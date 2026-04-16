import json
import sys
from pathlib import Path

import joblib
import numpy as np

OUTPUT_DIR = Path(__file__).resolve().parent
MODEL_PATH = OUTPUT_DIR / "model.joblib"


def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Missing trained model: {MODEL_PATH}")
    return joblib.load(MODEL_PATH)


def parse_inputs() -> tuple[float, float, float]:
    defaults = (400.0, 32.0, 70.0)
    if len(sys.argv) < 4:
        return defaults

    return tuple(float(value) for value in sys.argv[1:4])


def main() -> None:
    soil, temp, humidity = parse_inputs()
    model = load_model()

    sample = np.array([[soil, temp, humidity]], dtype=np.float32)
    prediction_score = float(model.predict_proba(sample)[0][1])
    irrigation_needed = prediction_score >= 0.5

    result = {
        "soil": soil,
        "temp": temp,
        "humidity": humidity,
        "prediction_score": round(prediction_score, 4),
        "result": "Irrigation Needed" if irrigation_needed else "No Irrigation Required",
        "recommendation": "Start irrigation" if irrigation_needed else "Hold irrigation",
    }
    print(json.dumps(result))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"error": str(exc)}))
        raise SystemExit(1) from exc