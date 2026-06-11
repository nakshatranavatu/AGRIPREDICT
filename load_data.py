import os
import django
import pandas as pd

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from core.models import State, District, Crop, CropProduction

# Load dataset
file_path = "crop-wise-area-production-yield.csv"  

print("Loading dataset...")
df = pd.read_csv(file_path)

# Clean column names (remove spaces, lowercase)
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

print("Dataset loaded.")
print("Total rows:", len(df))
print("Columns:", df.columns.tolist())

print("Extracting unique states...")

unique_states = df[['state_name', 'state_code']].drop_duplicates()

states_to_create = []

for _, row in unique_states.iterrows():
    states_to_create.append(
        State(
            name=row['state_name'].strip(),
            state_code=int(row['state_code'])
        )
    )

State.objects.bulk_create(states_to_create, ignore_conflicts=True)

print("States inserted.")

print("Extracting unique districts...")

# Refresh state objects from DB
state_map = {state.name: state for state in State.objects.all()}

unique_districts = df[['district_name', 'district_code', 'state_name']].drop_duplicates()

districts_to_create = []

for _, row in unique_districts.iterrows():
    state_obj = state_map.get(row['state_name'].strip())
    
    if state_obj:
        districts_to_create.append(
            District(
                name=row['district_name'].strip(),
                district_code=int(row['district_code']),
                state=state_obj
            )
        )

District.objects.bulk_create(districts_to_create, ignore_conflicts=True)

print("Districts inserted.")

print("Extracting unique crops...")

unique_crops = df[['crop_name', 'crop_code', 'crop_type']].drop_duplicates()

crops_to_create = []

for _, row in unique_crops.iterrows():
    crops_to_create.append(
        Crop(
            name=row['crop_name'].strip(),
            crop_code=int(row['crop_code']),
            crop_type=row['crop_type'].strip()
        )
    )

Crop.objects.bulk_create(crops_to_create, ignore_conflicts=True)

print("Crops inserted.")

print("Preparing dimension mappings...")

district_map = {
    (d.name, d.state.name): d
    for d in District.objects.select_related('state').all()
}

crop_map = {
    c.name: c
    for c in Crop.objects.all()
}

print("Mappings ready.")

print("Starting fact table insertion...")

batch_size = 5000
fact_batch = []
total_inserted = 0

for index, row in df.iterrows():
    state_name = row['state_name'].strip()
    district_name = row['district_name'].strip()
    crop_name = row['crop_name'].strip()

    district_obj = district_map.get((district_name, state_name))
    crop_obj = crop_map.get(crop_name)

    if district_obj and crop_obj:
        fact_batch.append(
            CropProduction(
                year=row['year'].strip(),
                season=row['season'].strip(),
                district=district_obj,
                crop=crop_obj,
                area=float(row['area']) if pd.notna(row['area']) else 0.0,
                production=float(row['production']) if pd.notna(row['production']) else 0.0,
                yield_value=float(row['yield']) if pd.notna(row['yield']) else 0.0
            )
        )

    if len(fact_batch) >= batch_size:
        CropProduction.objects.bulk_create(fact_batch)
        total_inserted += len(fact_batch)
        print(f"{total_inserted} records inserted...")
        fact_batch = []

# Insert remaining records
if fact_batch:
    CropProduction.objects.bulk_create(fact_batch)
    total_inserted += len(fact_batch)

print(f"Fact table loading complete. Total inserted: {total_inserted}")