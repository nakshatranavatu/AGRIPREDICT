import pandas as pd

file_path = "soil.csv"

df = pd.read_csv(file_path)

print("\n===== COLUMN NAMES =====")
print(df.columns)

print("\n===== FIRST 5 ROWS =====")
print(df.head())

print("\n===== DATASET SHAPE =====")
print(df.shape)