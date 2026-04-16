from pathlib import Path

import joblib
import numpy as np
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

SEED = 42
np.random.seed(SEED)

OUTPUT_DIR = Path(__file__).resolve().parent
MODEL_PATH = OUTPUT_DIR / "model.joblib"


def build_dataset(sample_count: int = 5000) -> tuple[np.ndarray, np.ndarray]:
    # Soil moisture (ESP32 AnalogRead): ~1500 (Wet) to ~4095 (Bone Dry)
    soil = np.random.uniform(0, 4095, sample_count)
    # Temperature in Celsius: 0 to 50
    temp = np.random.uniform(0, 50, sample_count)
    # Air Humidity in %: 0 to 100
    humidity = np.random.uniform(0, 100, sample_count)

    # Normalize to severities (0 = good/wet, 1 = bad/dry)
    # Higher exact soil value means WETTER. Lower value means DRIER.
    dryness = np.clip((4095 - soil) / 2500, 0, 1) 
    heat = np.clip((temp - 25) / 15, 0, 1)
    low_humidity = np.clip((60 - humidity) / 40, 0, 1)
    
    # Weighted risk score emphasizing actual soil moisture
    score = 0.60 * dryness + 0.25 * heat + 0.15 * low_humidity

    noise = np.random.normal(0, 0.05, sample_count)
    # Threshold: severity > 0.5 triggers irrigation requirement
    labels = (score + noise > 0.50).astype(int)

    features = np.column_stack((soil, temp, humidity)).astype(np.float32)
    return features, labels.astype(int)


features, labels = build_dataset()
train_features, test_features, train_labels, test_labels = train_test_split(
    features,
    labels,
    test_size=0.2,
    random_state=SEED,
    stratify=labels,
)

model = Pipeline(
    steps=[
        ("scaler", StandardScaler()),
        (
            "classifier",
            MLPClassifier(
                hidden_layer_sizes=(32, 16, 8),
                activation="relu",
                solver="adam",
                learning_rate_init=0.001,
                max_iter=500,
                random_state=SEED,
                early_stopping=True,
                validation_fraction=0.2,
                n_iter_no_change=20,
            ),
        ),
    ]
)

model.fit(train_features, train_labels)
predictions = model.predict(test_features)
accuracy = accuracy_score(test_labels, predictions)
joblib.dump(model, MODEL_PATH)

print(f"Training complete: accuracy={accuracy:.3f}")
print(f"Saved model to {MODEL_PATH}")
