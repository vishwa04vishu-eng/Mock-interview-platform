import os
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import joblib

def ground_truth_score(sem, kw, bm25, struct, sent, wn, hasEx, hasNum, kwDen):
    contentSynergy = sem * kw
    contentBase = (sem * 0.35) + (kw * 0.30) + (bm25 * 0.15)
    synergyBonus = 0.08 * (contentSynergy - 0.4) / 0.6 if contentSynergy > 0.4 else 0
    commScore = (struct * 0.55) + (sent * 0.35) + (hasEx * 0.06) + (hasNum * 0.04)
    if kwDen < 0.3:
        kwBonus = kwDen * 0.5
    elif kwDen < 0.7:
        kwBonus = 0.15 + (kwDen - 0.3) * 0.3
    else:
        kwBonus = 0.27 + (kwDen - 0.7) * 0.1

    if wn < 0.05: lengthMultiplier = 0.15
    elif wn < 0.12: lengthMultiplier = 0.40
    elif wn < 0.25: lengthMultiplier = 0.70
    elif wn <= 0.85: lengthMultiplier = 1.00
    else: lengthMultiplier = 0.88

    rawScore = (contentBase * 0.70 + commScore * 0.22 + kwBonus * 0.08 + synergyBonus) * lengthMultiplier
    score = max(0, min(10, rawScore * 10))
    noise = np.random.normal(0, 0.25)
    score = max(0, min(10, score + noise))
    return score

import csv

def generate_training_data(csv_path='../public/dataset/interview_questions.csv'):
    np.random.seed(42)
    X = []
    y = []

    try:
        row_count = 0
        with open(csv_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.reader(f)
            next(reader) # skip header
            for _ in reader:
                row_count += 1
        print(f"Found {row_count} questions in {csv_path}. Generating 4 variants for each...")
    except Exception as e:
        print(f"Notice: Could not read {csv_path} ({e}). Falling back to 1500 default questions.")
        row_count = 1500

    n = row_count * 4

    for i in range(n):
        tier = i % 4
        if tier == 0:
            features = [np.random.beta(1.2, 5), np.random.beta(1.0, 5), np.random.beta(1.0, 4), np.random.beta(1.5, 5), np.random.beta(2, 4), np.random.beta(1.2, 6), 1 if np.random.uniform() < 0.08 else 0, 1 if np.random.uniform() < 0.05 else 0, np.random.beta(1.0, 5)]
        elif tier == 1:
            features = [np.random.beta(3, 4), np.random.beta(2.5, 3.5), np.random.beta(2.5, 3.5), np.random.beta(3, 3), np.random.beta(3, 3), np.random.beta(3, 4), 1 if np.random.uniform() < 0.35 else 0, 1 if np.random.uniform() < 0.25 else 0, np.random.beta(2.5, 3.5)]
        elif tier == 2:
            features = [np.random.beta(5, 2.5), np.random.beta(4.5, 2), np.random.beta(5, 2), np.random.beta(5, 2), np.random.beta(5, 2), np.random.beta(5, 3), 1 if np.random.uniform() < 0.70 else 0, 1 if np.random.uniform() < 0.55 else 0, np.random.beta(5, 2)]
        else:
            features = [np.random.beta(8, 1.5), np.random.beta(7, 1.5), np.random.beta(7, 1.5), np.random.beta(8, 1.5), np.random.beta(8, 1.5), np.random.beta(6, 2), 1 if np.random.uniform() < 0.90 else 0, 1 if np.random.uniform() < 0.75 else 0, np.random.beta(7, 1.5)]
        X.append(features)
        y.append(ground_truth_score(*features))

    return np.array(X), np.array(y)

if __name__ == '__main__':
    print("Generating synthetic data relative to the dataset size...")
    X, y = generate_training_data()
    print(f"Training RandomForestRegressor on {len(X)} samples...")
    model = RandomForestRegressor(n_estimators=40, max_depth=8, min_samples_split=6, random_state=42, n_jobs=-1)
    model.fit(X, y)
    os.makedirs('model_data', exist_ok=True)
    joblib.dump(model, 'model_data/rf_model.pkl')
    print("Training complete. Model saved to model_data/rf_model.pkl")
