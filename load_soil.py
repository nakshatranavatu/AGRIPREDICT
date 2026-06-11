import os
import django
import pandas as pd

# Setup Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from core.models import Soil, District

# 🔁 Replace with your actual soil CSV filename
file_path = "soil.csv"

print("Loading soil dataset...")

df = pd.read_csv(file_path)

# Clean column names (removes hidden spaces like 'District ')
df.columns = df.columns.str.strip()

print("Columns:", df.columns.tolist())
print("Dataset loaded. Rows:", len(df))

inserted = 0
not_found = 0

for _, row in df.iterrows():
    district_name = str(row["District"]).strip()

    # Use filter instead of get to avoid MultipleObjectsReturned error
    district = District.objects.filter(name=district_name).first()

    if district:
        Soil.objects.update_or_create(
            district=district,
            defaults={
                "zinc": row["Zn %"],
                "iron": row["Fe%"],
                "copper": row["Cu %"],
                "manganese": row["Mn %"],
                "boron": row["B %"],
                "sulfur": row["S %"],
            }
        )
        inserted += 1
    else:
        not_found += 1

print("Inserted/Updated:", inserted)
print("Districts not found:", not_found)
print("Soil loading complete.")