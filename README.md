# InterviewAI — Cloud ML Mock Interview Platform

A full-stack mock interview platform powered by **pure Machine Learning models** running entirely in the browser.
**No external AI API required.** Authentication via Clerk.

---

## 🤖 ML Models Used (100% In-Browser)

| Model | Location | Purpose |
|-------|----------|---------|
| **TF-IDF Vectorizer** | `mlEvaluator.js` | Term frequency–inverse document frequency for semantic scoring |
| **Cosine Similarity** | `mlEvaluator.js` | Measures semantic overlap between user answer and model answer |
| **BM25 (Okapi BM25)** | `mlEvaluator.js` | Probabilistic relevance ranking of answer content |
| **Porter Stemmer (Lite)** | `mlEvaluator.js` | Morphological normalization for better matching |
| **Naive Bayes Sentiment** | `mlEvaluator.js` | Confidence/hesitancy classification from linguistic signals |
| **Q-Learning (Pre-trained)** | `adaptiveEngine.js` | Difficulty adaptation via state-action Q-table |
| **Thompson Sampling** | `adaptiveEngine.js` | Beta distribution sampling for exploration vs. exploitation |
| **Category Weakness Detector** | `adaptiveEngine.js` | Targets weak question types based on score history |
| **Composite Ensemble Model** | `mlEvaluator.js` | Weighted combination of all sub-scores (see weights below) |

### Composite Scoring Weights
```
TF-IDF Cosine Similarity : 35%
Keyword Match Rate        : 30%
BM25 Relevance Score      : 15%
Structure/Length Analysis : 12%
Sentiment/Confidence      :  8%
```

### Adaptive Engine Algorithm
```
Performance State = f(rolling_avg_last_3_scores)
  → STRUGGLING (< 4.5) | BELOW_AVG | AVERAGE | ABOVE_AVG | EXCELLENT (≥ 8.5)

Next Difficulty = Thompson_Sample(Q_TABLE[state][current_difficulty])
  with ε-greedy exploration (ε decays from 0.2 → 0.05 over session)

If weak category detected → prioritize that type in next selection
Anti-repetition: seenIds Set prevents same question twice
```

---

## 🗄️ Kaggle Dataset Integration

**Primary Dataset (50K+ records):**
- Name: "Interview Questions and Answers Dataset"
- URL: https://www.kaggle.com/datasets/nikhilroxtomar/interview-questions-and-answers
- Records: 52,000+ Q&A pairs across 15+ job domains

**Secondary Dataset (60K+ records):**
- Name: "Data Science Interview Questions"
- URL: https://www.kaggle.com/datasets/mchirico/ml-job-interview-questions

### Integrating the 50K Dataset (Production)
```python
# 1. Download CSV from Kaggle
# 2. Parse and normalize:
import pandas as pd
df = pd.read_csv('interview_questions.csv')

# 3. Map columns to schema:
# question_id, question_text, domain, type (technical/behavioral),
# difficulty, expected_keywords, model_answer, category

# 4. Expose via REST API:
# GET /api/questions?domain=&difficulty=&type=&count=

# 5. In adaptiveEngine.js, replace QUESTION_BANK with API call:
async function fetchFromAPI(domain, difficulty, count) {
  const res = await fetch(`/api/questions?domain=${domain}&difficulty=${difficulty}&count=${count}`)
  return res.json()
}
```

The current `questionBank.js` contains a representative sample (~200 questions) structured identically to the Kaggle dataset schema for seamless replacement.

---

## 🏗️ Architecture

```
Frontend (Vite + React)
├── Clerk Auth (OAuth + Email)          ← User Authentication Module
├── /pages/NewInterview.jsx             ← Interview Management Module
│   └── generateInitialQuestions()     ← Local ML question bank selection
├── /pages/InterviewSession.jsx         ← Adaptive Question + Evaluation
│   ├── AdaptiveEngine (Q-Learning)    ← Adaptive Question Generation Module
│   └── evaluateAnswer (TF-IDF/BM25)  ← Answer Evaluation Module
├── /pages/Results.jsx                  ← Feedback Generation Module
│   └── generateFeedbackReport()       ← ML feedback report
├── /utils/mlEvaluator.js              ← Core ML evaluation engine
├── /utils/adaptiveEngine.js           ← Q-Learning adaptive system
├── /utils/questionBank.js             ← 200+ questions (Kaggle schema)
└── /utils/storage.js                  ← LocalStorage persistence
```

---

## ⚡ Setup (No API Key Needed)

```bash
# 1. Install dependencies
npm install

# 2. .env is pre-configured with Clerk key
# No other API keys required!

# 3. Run
npm run dev

# 4. Build for production
npm run build
```

---

## ☁️ Cloud Deployment

```bash
# Vercel
vercel --prod

# Netlify
npm run build && netlify deploy --prod --dir=dist
```

Add `VITE_CLERK_PUBLISHABLE_KEY` to environment variables in your cloud platform.
