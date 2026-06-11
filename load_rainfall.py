import os
import django
import pandas as pd

# Setup Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from core.models import Rainfall

print("Loading rainfall dataset...")

file_path = "rainfall in india 1901-2015.csv"

df = pd.read_csv(file_path)

# Filter only overlapping years
df = df[(df["YEAR"] >= 1997) & (df["YEAR"] <= 2015)]

print("Filtered years:", df["YEAR"].min(), "-", df["YEAR"].max())
print("Total rows after filter:", len(df))

count = 0

for _, row in df.iterrows():
    Rainfall.objects.create(
        subdivision=row["SUBDIVISION"],
        year=int(row["YEAR"]),
        jan=row["JAN"],
        feb=row["FEB"],
        mar=row["MAR"],
        apr=row["APR"],
        may=row["MAY"],
        jun=row["JUN"],
        jul=row["JUL"],
        aug=row["AUG"],
        sep=row["SEP"],
        oct=row["OCT"],
        nov=row["NOV"],
        dec=row["DEC"],
        annual=row["ANNUAL"],
    )

    count += 1

print("Rainfall records inserted:", count)
print("Rainfall loading complete.")