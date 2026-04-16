SMART FARMING ADVISOR

Project summary:
- IoT sensor inputs for soil moisture, temperature, and humidity
- Deep learning based irrigation prediction
- Cloud-style API layer for centralized inference
- Web dashboard for demo and visualization
- NLP assistant for farming queries

Current demo flow:
1. Train the model in ml-model/model.py
2. Start the backend API in backend/server.js
3. Start the frontend in frontend/
4. Use the chatbot endpoint through the backend
5. Keep ESP32 as the hardware extension for the final phase

Install dependencies:
- Python: pip install -r ml-model/requirements.txt
- Backend: npm install inside backend/
- Frontend: npm install inside frontend/

Run order for the software-only demo:
1. cd ml-model
2. python model.py
3. cd ../backend
4. npm start
5. cd ../frontend
6. npm run dev

API endpoints:
- GET /health
- POST /predict
- POST /chat

Suggested demo inputs:
- Soil: 400
- Temperature: 32
- Humidity: 70

Hardware note:
- ESP32 code is kept for the IoT phase, but the current demo can run without any physical devices.
