const express = require("express");
const cors = require("cors");
const path = require("path");
const { spawn } = require("child_process");

const app = express();
const pythonExecutable = process.env.PYTHON_EXECUTABLE || path.resolve(__dirname, "..", ".venv", "Scripts", "python.exe");
const predictScript = path.resolve(__dirname, "..", "ml-model", "predict.py");

app.use(cors());
app.use(express.json());

function runPython(scriptPath, args) {
    return new Promise((resolve, reject) => {
        const processHandle = spawn(pythonExecutable, [scriptPath, ...args.map(String)]);
        let stdout = "";
        let stderr = "";

        processHandle.stdout.on("data", (data) => {
            stdout += data.toString();
        });

        processHandle.stderr.on("data", (data) => {
            stderr += data.toString();
        });

        processHandle.on("error", reject);
        processHandle.on("close", (code) => {
            if (code !== 0) {
                reject(new Error(stderr || `Python exited with code ${code}`));
                return;
            }

            resolve(stdout.trim());
        });
    });
}

function buildChatReply(message) {
    const normalized = String(message || "").toLowerCase();

    if (normalized.includes("water") || normalized.includes("irrigat") || normalized.includes("moisture")) {
        return {
            intent: "irrigation",
            reply: "The crop likely needs watering. Use the sensor reading trend with the model output before irrigating.",
        };
    }

    if (normalized.includes("crop") || normalized.includes("plant") || normalized.includes("season")) {
        return {
            intent: "crop_guidance",
            reply: "Match crop choice with temperature and humidity. I can help explain the current condition and next action.",
        };
    }

    if (normalized.includes("humidity") || normalized.includes("weather") || normalized.includes("rain")) {
        return {
            intent: "weather",
            reply: "Weather and humidity affect irrigation timing. Avoid watering immediately before expected rainfall.",
        };
    }

    if (normalized.includes("fertil") || normalized.includes("soil")) {
        return {
            intent: "soil_health",
            reply: "Soil moisture should be checked first, then fertilizer timing can be planned more safely.",
        };
    }

    return {
        intent: "fallback",
        reply: "Ask me about irrigation, crop choice, soil moisture, temperature, humidity, or weather.",
    };
}

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.post("/predict", async (req, res) => {
    try {
        const soil = Number(req.body.soil);
        const temp = Number(req.body.temp);
        const humidity = Number(req.body.humidity);

        if ([soil, temp, humidity].some((value) => Number.isNaN(value))) {
            return res.status(400).json({ error: "soil, temp, and humidity must be numbers" });
        }

        const output = await runPython(predictScript, [soil, temp, humidity]);
        const parsed = JSON.parse(output);
        return res.json(parsed);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.post("/chat", (req, res) => {
    const reply = buildChatReply(req.body.message);
    res.json(reply);
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));