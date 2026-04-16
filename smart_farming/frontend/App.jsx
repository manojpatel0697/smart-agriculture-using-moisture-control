import { useState } from "react";
import axios from "axios";

const initialSensorState = {
  soil: "400",
  temp: "32",
  humidity: "70",
};

function App() {
  const [sensorValues, setSensorValues] = useState(initialSensorState);
  const [question, setQuestion] = useState("Should I irrigate the crops now?");
  const [prediction, setPrediction] = useState(null);
  const [chatReply, setChatReply] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateSensorValue = (field, value) => {
    setSensorValues((current) => ({ ...current, [field]: value }));
  };

  const analyze = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.post("http://localhost:5000/predict", {
        soil: Number(sensorValues.soil),
        temp: Number(sensorValues.temp),
        humidity: Number(sensorValues.humidity),
      });
      setPrediction(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Prediction request failed");
    } finally {
      setLoading(false);
    }
  };

  const askAssistant = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.post("http://localhost:5000/chat", {
        message: question,
      });
      setChatReply(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Chat request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", maxWidth: 900, margin: "2rem auto", padding: "2rem", backgroundColor: "#f9fcf9", borderRadius: "12px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
      <header style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ color: "#2e7d32", fontSize: "2.5rem", margin: "0 0 10px 0" }}>🌱 AI Smart Farming Advisor</h1>
        <p style={{ color: "#555", fontSize: "1.1rem", margin: 0 }}>IoT Sensors  •  Cloud Computing  •  Deep Learning  •  NLP</p>
      </header>

      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        <section style={{ flex: "1 1 300px", backgroundColor: "#fff", padding: "1.5rem", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.04)" }}>
          <h2 style={{ color: "#388e3c", marginTop: 0, borderBottom: "2px solid #e8f5e9", paddingBottom: "10px" }}>📡 Sensor Data (IoT)</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
            <label style={{ fontWeight: "bold", color: "#333" }}>
              💧 Soil Moisture (0-4095)
              <input
                type="number"
                value={sensorValues.soil}
                onChange={(event) => updateSensorValue("soil", event.target.value)}
                style={{ display: "block", width: "100%", padding: "10px", marginTop: "6px", border: "1px solid #c8e6c9", borderRadius: "6px", fontSize: "1rem", boxSizing: "border-box" }}
              />
            </label>
            <label style={{ fontWeight: "bold", color: "#333" }}>
              🌡️ Temperature (°C)
              <input
                type="number"
                value={sensorValues.temp}
                onChange={(event) => updateSensorValue("temp", event.target.value)}
                style={{ display: "block", width: "100%", padding: "10px", marginTop: "6px", border: "1px solid #c8e6c9", borderRadius: "6px", fontSize: "1rem", boxSizing: "border-box" }}
              />
            </label>
            <label style={{ fontWeight: "bold", color: "#333" }}>
              ☁️ Humidity (%)
              <input
                type="number"
                value={sensorValues.humidity}
                onChange={(event) => updateSensorValue("humidity", event.target.value)}
                style={{ display: "block", width: "100%", padding: "10px", marginTop: "6px", border: "1px solid #c8e6c9", borderRadius: "6px", fontSize: "1rem", boxSizing: "border-box" }}
              />
            </label>
          </div>
          <button 
            onClick={analyze} 
            disabled={loading} 
            style={{ width: "100%", padding: "12px", marginTop: "1.5rem", backgroundColor: "#4caf50", color: "white", border: "none", borderRadius: "6px", fontSize: "1.1rem", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", transition: "background-color 0.2s" }}
            onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = "#388e3c")}
            onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = "#4caf50")}
          >
            {loading ? "Processing..." : "🧠 Analyze Irrigation Need"}
          </button>
        </section>

        <section style={{ flex: "1 1 400px", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.04)", flex: 1 }}>
            <h2 style={{ color: "#1976d2", marginTop: 0, borderBottom: "2px solid #e3f2fd", paddingBottom: "10px" }}>📊 Deep Learning Prediction</h2>
            {prediction ? (
              <div style={{ marginTop: "1rem", padding: "1rem", backgroundColor: prediction.result.includes("Needed") ? "#ffebee" : "#e8f5e9", borderRadius: "8px", borderLeft: prediction.result.includes("Needed") ? "4px solid #f44336" : "4px solid #4caf50" }}>
                <h3 style={{ margin: "0 0 10px 0", color: prediction.result.includes("Needed") ? "#d32f2f" : "#388e3c" }}>{prediction.result}</h3>
                <p style={{ margin: "5px 0", fontSize: "1.1rem" }}><strong>Action:</strong> {prediction.recommendation}</p>
                <p style={{ margin: "5px 0", color: "#666" }}><strong>Model Confidence:</strong> {(prediction.prediction_score * 100).toFixed(1)}%</p>
              </div>
            ) : (
              <p style={{ color: "#777", fontStyle: "italic", marginTop: "1rem" }}>Awaiting sensor data. Click analyze to trigger the cloud AI model.</p>
            )}
          </div>

          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.04)", flex: 1 }}>
            <h2 style={{ color: "#f57c00", marginTop: 0, borderBottom: "2px solid #fff3e0", paddingBottom: "10px" }}>💬 Farming NLP Assistant</h2>
            <textarea
              rows="3"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              style={{ width: "100%", padding: "10px", marginTop: "1rem", border: "1px solid #ffe0b2", borderRadius: "6px", fontSize: "1rem", boxSizing: "border-box", resize: "vertical" }}
            />
            <button 
              onClick={askAssistant} 
              disabled={loading} 
              style={{ width: "100%", padding: "10px", marginTop: "10px", backgroundColor: "#ff9800", color: "white", border: "none", borderRadius: "6px", fontSize: "1rem", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer" }}
              onMouseOver={(e) => !loading && (e.currentTarget.style.backgroundColor = "#f57c00")}
              onMouseOut={(e) => !loading && (e.currentTarget.style.backgroundColor = "#ff9800")}
            >
              {loading ? "Thinking..." : "Ask Question"}
            </button>
            
            {chatReply ? (
              <div style={{ marginTop: "1rem", padding: "1rem", backgroundColor: "#fff3e0", borderRadius: "8px", borderLeft: "4px solid #ffb74d" }}>
                <p style={{ margin: 0, color: "#e65100" }}><strong>Assistant:</strong> {chatReply.reply}</p>
              </div>
            ) : (
              <p style={{ color: "#777", fontStyle: "italic", marginTop: "1rem" }}>Type a question about crops, weather, or watering...</p>
            )}
          </div>

        </section>
      </div>

      {error && <div style={{ marginTop: "1.5rem", padding: "1rem", backgroundColor: "#ffebee", color: "#c62828", borderRadius: "8px", border: "1px solid #ef9a9a", textAlign: "center", fontWeight: "bold" }}>Error: {error}</div>}
    </div>
  );
}

export default App;
