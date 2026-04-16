from flask import Flask, jsonify, request

app = Flask(__name__)


def build_reply(message: str) -> dict:
    normalized = message.lower().strip()

    if any(keyword in normalized for keyword in ["water", "irrigat", "moisture", "dry"]):
        return {
            "intent": "irrigation",
            "reply": "Soil looks dry or irrigation was asked about. Start watering if the sensor trend stays low for the next reading.",
        }

    if any(keyword in normalized for keyword in ["crop", "season", "plant"]):
        return {
            "intent": "crop_guidance",
            "reply": "Choose a crop that matches the current temperature and humidity pattern. Warm, humid conditions usually favor water-loving crops.",
        }

    if any(keyword in normalized for keyword in ["temperature", "temp", "heat"]):
        return {
            "intent": "temperature",
            "reply": "Monitor temperature spikes because high heat increases irrigation demand and crop stress.",
        }

    if any(keyword in normalized for keyword in ["humidity", "weather", "rain"]):
        return {
            "intent": "weather",
            "reply": "Humidity and rain forecasts should be considered before irrigating to avoid overwatering.",
        }

    if any(keyword in normalized for keyword in ["fertil", "nutrient", "soil"]):
        return {
            "intent": "soil_health",
            "reply": "Healthy soil moisture and nutrient balance both matter. Check irrigation first, then fertilizer timing.",
        }

    return {
        "intent": "fallback",
        "reply": "Ask me about irrigation, crop choice, soil moisture, temperature, humidity, or weather.",
    }


@app.route("/chat", methods=["POST"])
def chat():
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", ""))
    return jsonify(build_reply(message))


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=False)
