import pandas as pd
import numpy as np

# Create a DataFrame with missing values
data = {'A': [1, 2, np.nan, 4, 5],
        'B': [10, np.nan, 30, np.nan, 50]}
df = pd.DataFrame(data)

print("Original DataFrame:")
print(df)

# Interpolate using the default linear method
df_interpolated = df.interpolate()

print("\nInterpolated DataFrame (linear):")
print(df_interpolated)

# Interpolate using a specific method (e.g., cubic)
df_cubic_interpolated = df.interpolate(method='cubic')

print("\nInterpolated DataFrame (cubic):")
print(df_cubic_interpolated)