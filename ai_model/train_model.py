import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib

# Load dataset
df = pd.read_csv("radar_signals_dataset.csv")

# Separate features and target
X = df[["frequency", "pri", "pulse_width", "beam_width"]]
y = df["label"]

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# Feature Scaling
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Train Random Forest Classifier
# Using a moderate depth and estimator count to avoid overfitting while achieving high accuracy
model = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42)
model.fit(X_train_scaled, y_train)

# Evaluate model
y_pred = model.predict(X_test_scaled)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model Training Complete.")
print(f"Accuracy on Test Set: {accuracy:.4f}")
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# Save the trained model and scaler to disk
joblib.dump(model, "radar_classifier_model.joblib")
joblib.dump(scaler, "radar_scaler.joblib")
print("Saved 'radar_classifier_model.joblib' and 'radar_scaler.joblib'")
