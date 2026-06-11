from django.urls import path
from .views import yield_trend, yield_rainfall_trend, rainfall_yield_correlation, predict_yield, get_states
urlpatterns = [
    path('yield-trend/', yield_trend),
    path('yield-rainfall-trend/', yield_rainfall_trend),
    path('rainfall-yield-correlation/', rainfall_yield_correlation),
    path('predict-yield/', predict_yield),   # 👈 ADD THIS LINE
    path('states/', get_states),
]