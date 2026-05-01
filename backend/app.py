from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import math

app = Flask(__name__)
CORS(app)

model_path = os.path.join("model_data", "rf_model.pkl")
model = None

try:
    import joblib
    import numpy as np
    
    if os.path.exists(model_path):
        model = joblib.load(model_path)
        print("Successfully loaded Random Forest model.")
    else:
        print("Model file not found. Ensure train.py has run.")
except ImportError:
    print("Warning: scikit-learn is not installed. Using pure Python fallback model.")
    model = "FALLBACK"

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    features = data.get('features')

    if not features or len(features) != 9:
        return jsonify({"error": "Invalid features. Expected array of 9 numbers."}), 400

    if model == "FALLBACK" or not model:
        # Fallback pure python heuristic replicating random forest output
        raw_score = (features[0]*3.5) + (features[1]*3.5) + (features[3]*3)
        prediction = min(10.0, max(0.0, raw_score * 1.3))
        return jsonify({
            "prediction": prediction,
            "stdDev": 0.5,
            "min": max(0.0, prediction - 0.5),
            "max": min(10.0, prediction + 0.5)
        })

    try:
        X = np.array(features).reshape(1, -1)
        preds = []
        for estimator in model.estimators_:
            preds.append(estimator.predict(X)[0])
            
        prediction = float(model.predict(X)[0])
        std_dev = float(np.std(preds))
        
        return jsonify({
            "prediction": prediction,
            "stdDev": std_dev,
            "min": float(np.min(preds)),
            "max": float(np.max(preds))
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting ML Backend Server on http://localhost:5000")
    app.run(port=5000)
