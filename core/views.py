from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.http import JsonResponse
from django.db.models import Avg
import joblib
import numpy as np
import os
from .models import Rainfall, CropProduction

# Load model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_data = joblib.load(os.path.join(BASE_DIR, "yield_model.pkl"))
model = model_data['model']
le_crop = model_data['le_crop']
le_season = model_data['le_season']

state_to_subdivision = {
    "Telangana": "TELANGANA",
    "Kerala": "KERALA",
    "Tamil Nadu": "TAMIL NADU",
    "Bihar": "BIHAR",
    "Chhattisgarh": "CHHATTISGARH",
    "Uttarakhand": "UTTARAKHAND",
    "Himachal Pradesh": "HIMACHAL PRADESH",
    "Punjab": "PUNJAB",
    "Jharkhand": "JHARKHAND",
    "Odisha": "ORISSA",
    "Arunachal Pradesh": "ARUNACHAL PRADESH",
    "Tripura": "NAGA MANI MIZO TRIPURA",
    "Mizoram": "NAGA MANI MIZO TRIPURA",
    "Manipur": "NAGA MANI MIZO TRIPURA",
    "Nagaland": "NAGA MANI MIZO TRIPURA",
    "Assam": "ASSAM & MEGHALAYA",
    "Meghalaya": "ASSAM & MEGHALAYA",
    "Delhi": "HARYANA DELHI & CHANDIGARH",
    "Chandigarh": "HARYANA DELHI & CHANDIGARH",
    "Haryana": "HARYANA DELHI & CHANDIGARH",
    "Goa": "KONKAN & GOA",
    "Gujarat": "GUJARAT REGION",
    "Madhya Pradesh": "WEST MADHYA PRADESH",
    "Maharashtra": "MADHYA MAHARASHTRA",
    "Rajasthan": "WEST RAJASTHAN",
    "Uttar Pradesh": "WEST UTTAR PRADESH",
    "West Bengal": "GANGETIC WEST BENGAL",
    "Sikkim": "SUB HIMALAYAN WEST BENGAL & SIKKIM",
    "Andhra Pradesh": "COASTAL ANDHRA PRADESH",
    "Karnataka": "NORTH INTERIOR KARNATAKA",
    "Andaman And Nicobar Islands": "ANDAMAN & NICOBAR ISLANDS",
    "Jammu And Kashmir": "JAMMU & KASHMIR",
    "Ladakh": "JAMMU & KASHMIR",
    "The Dadra And Nagar Haveli And Daman And Diu": "GUJARAT REGION",
    "Puducherry": "TAMIL NADU"
}


def get_states(request):
    states = Rainfall.objects.values_list('subdivision', flat=True).distinct()
    return JsonResponse(list(states), safe=False)


@api_view(["POST"])
def predict_yield(request):
    try:
        data = request.data
        crop = data.get("crop")
        season = data.get("season")
        area = float(data.get("area", 1000))
        production = float(data.get("production", 1000))

        if not crop or not season:
            return Response({"error": "crop and season are required"}, status=400)

        crop_enc = le_crop.transform([crop])[0]
        season_enc = le_season.transform([season])[0]

        X = np.array([[crop_enc, season_enc, area, production]])
        prediction = model.predict(X)[0]

        return Response({"predicted_yield": round(float(prediction), 3)})

    except ValueError as e:
        return Response({"error": f"Invalid crop or season value: {str(e)}"}, status=400)
    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(['GET'])
def health_check(request):
    return Response({"status": "AGRI_PREDICT_2 backend running successfully"})


@api_view(['GET'])
def yield_rainfall_trend(request):
    state = request.GET.get('state')
    crop = request.GET.get('crop')

    if not state or not crop:
        return Response({"error": "state and crop are required"}, status=400)

    subdivision = state_to_subdivision.get(state)
    if not subdivision:
        return Response({"error": "State not mapped to subdivision"}, status=400)

    crop_data = (
        CropProduction.objects
        .filter(district__state__name=state, crop__name=crop, year__range=("1997-98", "2015-16"))
        .values("year")
        .annotate(avg_yield=Avg("yield_value"))
        .order_by("year")
    )

    results = []
    for entry in crop_data:
        year_str = entry["year"]
        year_int = int(year_str.split("-")[0])
        rainfall = Rainfall.objects.filter(subdivision=subdivision, year=year_int).first()
        results.append({
            "year": year_str,
            "avg_yield": entry["avg_yield"],
            "annual_rainfall": rainfall.annual if rainfall else None
        })

    return Response(results)


@api_view(['GET'])
def yield_trend(request):
    district = request.GET.get('district')
    crop = request.GET.get('crop')

    if not district or not crop:
        return Response({"error": "district and crop are required"}, status=400)

    data = (
        CropProduction.objects
        .filter(district__name=district, crop__name=crop)
        .values('year')
        .annotate(avg_yield=Avg('yield_value'))
        .order_by('year')
    )

    return Response(list(data))


@api_view(['GET'])
def rainfall_yield_correlation(request):
    state = request.GET.get('state')
    crop = request.GET.get('crop')

    if not state or not crop:
        return Response({"error": "state and crop are required"}, status=400)

    subdivision = state_to_subdivision.get(state)
    if not subdivision:
        return Response({"error": "State not mapped"}, status=400)

    crop_data = (
        CropProduction.objects
        .filter(district__state__name=state, crop__name=crop, year__range=("1997-98", "2015-16"))
        .values("year")
        .annotate(avg_yield=Avg("yield_value"))
        .order_by("year")
    )

    rainfall_values = []
    yield_values = []

    for entry in crop_data:
        year_str = entry["year"]
        year_int = int(year_str.split("-")[0])
        rainfall = Rainfall.objects.filter(subdivision=subdivision, year=year_int).first()
        if rainfall and entry["avg_yield"] is not None:
            rainfall_values.append(rainfall.annual)
            yield_values.append(entry["avg_yield"])

    if len(rainfall_values) < 2:
        return Response({"error": "Not enough data for correlation"}, status=400)

    correlation = np.corrcoef(rainfall_values, yield_values)[0, 1]

    return Response({
        "state": state,
        "crop": crop,
        "correlation_coefficient": round(float(correlation), 4),
        "data_points": len(rainfall_values)
    })