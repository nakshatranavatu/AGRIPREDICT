import joblib
import os
import django
import numpy as np
import pandas as pd

# -------------------------
# Django Setup
# -------------------------
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from core.models import CropProduction, Rainfall, Soil
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import r2_score

print("Loading data into memory...")

# -------------------------
# Load Soil Data
# -------------------------
soil_map = {s.district.id: s for s in Soil.objects.select_related("district")}

# -------------------------
# Load Rainfall Data
# -------------------------
rainfall_map = {(r.subdivision.upper(), r.year): r for r in Rainfall.objects.all()}

print("Building ML dataset...")

rows = []

for record in CropProduction.objects.select_related("district__state", "crop"):

    if record.yield_value is None:
        continue

    if not record.district or not record.district.state:
        continue

    state_name = record.district.state.name.upper()

    try:
        year_int = int(record.year.split("-")[0])
    except:
        continue

    soil = soil_map.get(record.district.id)
    rainfall = rainfall_map.get((state_name, year_int))

    if not soil or not rainfall or rainfall.annual is None:
        continue

    nutrients = [
        soil.zinc,
        soil.iron,
        soil.copper,
        soil.manganese,
        soil.boron,
        soil.sulfur
    ]

    if any(v is None for v in nutrients):
        continue

    rows.append({
        "rainfall": rainfall.annual,
        "zinc": soil.zinc,
        "iron": soil.iron,
        "copper": soil.copper,
        "manganese": soil.manganese,
        "boron": soil.boron,
        "sulfur": soil.sulfur,
        "crop": record.crop.name,
        "season": record.season,
        "yield": record.yield_value
    })

print("Total rows before DataFrame:", len(rows))

df = pd.DataFrame(rows)
df = df.dropna()

print("After cleaning:", len(df))

# -------------------------
# 🔥 NORMALIZATION STEP
# -------------------------
df["crop_mean_yield"] = df.groupby("crop")["yield"].transform("mean")
df["normalized_yield"] = df["yield"] - df["crop_mean_yield"]

# Drop original yield columns
df = df.drop(columns=["yield", "crop_mean_yield"])

# -------------------------
# Encode categorical features
# -------------------------
df = pd.get_dummies(df, columns=["crop", "season"])

X = df.drop("normalized_yield", axis=1)
y = df["normalized_yield"]

print("Splitting data...")

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("Training Random Forest model...")

model = RandomForestRegressor(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

# -------------------------
# Evaluation
# -------------------------
y_pred_test = model.predict(X_test)
y_pred_train = model.predict(X_train)

print("\nModel Performance (Normalized Yield):")
print("Train R2:", round(r2_score(y_train, y_pred_train), 4))
print("Test R2:", round(r2_score(y_test, y_pred_test), 4))

# -------------------------
# Cross Validation
# -------------------------
print("\nRunning 5-Fold Cross Validation...")

cv_scores = cross_val_score(model, X, y, cv=5, scoring="r2", n_jobs=-1)

print("CV Scores:", np.round(cv_scores, 4))
print("Average CV R2:", round(cv_scores.mean(), 4))

# -------------------------
# Feature Importance
# -------------------------
print("\nExtracting Feature Importance...")

importance_df = pd.DataFrame({
    "Feature": X.columns,
    "Importance": model.feature_importances_
}).sort_values(by="Importance", ascending=False)

print("\nTop 15 Important Features:")
print(importance_df.head(15))

# -------------------------
# Save Model
# -------------------------
print("\nSaving model...")

joblib.dump(model, "yield_model.pkl")

print("Model saved as yield_model.pkl")