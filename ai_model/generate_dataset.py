import pandas as pd
import numpy as np

# Base parameters of the 11 radars we have in data.sql
# We map frequency ranges to their midpoints in MHz:
# - L-Band (1215-1400): midpoint = 1307.5
# - VHF (150-300): midpoint = 225.0
# - UHF (300-1000): midpoint = 650.0
# - S-Band (2000-4000): midpoint = 3000.0
# - X-Band (8000-12000): midpoint = 10000.0

radar_templates = [
    {"name": "AN/TPS-77", "freq": 1307.5, "pri": 1000.0, "pw": 6.0, "bw": 2.4},
    {"name": "JY-27A", "freq": 225.0, "pri": 3000.0, "pw": 50.0, "bw": 6.0},
    {"name": "YLC-8E", "freq": 650.0, "pri": 2500.0, "pw": 30.0, "bw": 4.5},
    {"name": "Saab Erieye", "freq": 3000.0, "pri": 500.0, "pw": 10.0, "bw": 3.0},
    {"name": "IBIS-150", "freq": 3000.0, "pri": 800.0, "pw": 8.0, "bw": 3.2},
    {"name": "JY-26", "freq": 650.0, "pri": 2800.0, "pw": 40.0, "bw": 5.5},
    {"name": "JY-11B", "freq": 1500.0, "pri": 900.0, "pw": 5.0, "bw": 2.8},
    {"name": "YLC-2V", "freq": 3000.0, "pri": 1200.0, "pw": 12.0, "bw": 3.5},
    {"name": "KLJ-7A", "freq": 10000.0, "pri": 200.0, "pw": 2.0, "bw": 1.5},
    {"name": "KLJ-10", "freq": 10000.0, "pri": 150.0, "pw": 1.5, "bw": 1.2},
    {"name": "Type 1475", "freq": 10000.0, "pri": 100.0, "pw": 1.0, "bw": 1.0}
]

samples_per_radar = 300
data = []

# Generate synthetic dataset with random noise (normal distribution)
np.random.seed(42)

for template in radar_templates:
    for _ in range(samples_per_radar):
        # 5% normal variation on frequency
        freq = np.random.normal(template["freq"], template["freq"] * 0.05)
        # 5% normal variation on PRI
        pri = np.random.normal(template["pri"], template["pri"] * 0.05)
        # 8% normal variation on pulse width
        pw = np.random.normal(template["pw"], template["pw"] * 0.08)
        # 5% normal variation on beam width
        bw = np.random.normal(template["bw"], template["bw"] * 0.05)
        
        # Ensure values stay positive
        freq = max(10.0, freq)
        pri = max(10.0, pri)
        pw = max(0.1, pw)
        bw = max(0.1, bw)
        
        data.append({
            "frequency": freq,
            "pri": pri,
            "pulse_width": pw,
            "beam_width": bw,
            "label": template["name"]
        })

df = pd.DataFrame(data)
df.to_csv("radar_signals_dataset.csv", index=False)
print(f"Generated dataset with {len(df)} samples saved to 'radar_signals_dataset.csv'")
