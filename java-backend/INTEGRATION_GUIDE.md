# Integration Guide: Java Backend with Python ML API

## Overview

This guide explains how the Java Spring Boot backend integrates with the Python Flask ML API to evaluate interview answers and provide scoring.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (React/Vue)                          │
│                  http://localhost:3000                           │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 │ HTTP REST API (JWT Auth)
                 │
┌────────────────▼─────────────────────────────────────────────────┐
│          Java Spring Boot Backend (Port 8080)                     │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ AnswerController                                         │   │
│  │  - POST /answers/submit                                 │   │
│  │  - GET /answers/history                                 │   │
│  └─────────────────────┬──────────────────────────────────┘   │
│                        │                                        │
│  ┌─────────────────────▼──────────────────────────────────┐   │
│  │ AnswerService                                          │   │
│  │  - Extract features from answer text                  │   │
│  │  - Call MLIntegrationService for scoring              │   │
│  │  - Generate feedback based on score                   │   │
│  └─────────────────────┬──────────────────────────────────┘   │
│                        │                                        │
│  ┌─────────────────────▼──────────────────────────────────┐   │
│  │ MLIntegrationService                                   │   │
│  │  - Use RestTemplate to call Python API                │   │
│  │  - Send features array to ML API                       │   │
│  │  - Parse ML prediction response                        │   │
│  │  - Handle API errors gracefully                        │   │
│  └─────────────────────┬──────────────────────────────────┘   │
│                        │                                        │
│  ┌─────────────────────▼──────────────────────────────────┐   │
│  │ MySQL Database                                         │   │
│  │  - Store user answers, scores, feedback               │   │
│  │  - Maintain user history                               │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────┬─────────────────────────────────────────────────┘
                 │
                 │ HTTP (RestTemplate)
                 │ POST /predict
                 │ Features: [9 doubles]
                 │
┌────────────────▼─────────────────────────────────────────────────┐
│          Python Flask ML API (Port 5000)                          │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Flask Route: POST /predict                              │   │
│  │  - Receive 9 features from Java backend                 │   │
│  │  - Load pre-trained Random Forest model                 │   │
│  │  - Predict answer score (0-10)                          │   │
│  │  - Return: prediction, stdDev, min, max                 │   │
│  └─────────────────────┬──────────────────────────────────┘   │
│                        │                                        │
│  ┌─────────────────────▼──────────────────────────────────┐   │
│  │ ML Model: Random Forest Regressor                       │   │
│  │  - 40 estimators, max_depth=8                           │   │
│  │  - Trained on synthetic data (6000+ samples)            │   │
│  │  - Predicts score range: 0-10                           │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

---

## Integration Flow: Step-by-Step

### Step 1: User Submits Answer

User POST request to Java Backend:
```
POST /api/answers/submit
Authorization: Bearer <jwt_token>

{
  "questionId": 1,
  "answerText": "Polymorphism allows objects to take multiple forms through method overloading..."
}
```

### Step 2: AnswerService Processing

The `AnswerService` processes the submission:

```java
// Extract features from the answer text
double[] features = extractFeaturesFromAnswer(answerText, question);

// Call ML Integration Service
Double score = mlIntegrationService.getPredictionScore(features);

// Generate feedback
String feedback = generateFeedback(score);

// Save to database
Answer answer = answerRepository.save(new Answer(...));
```

### Step 3: Feature Extraction

Nine features are extracted from the answer text:

| Feature | Name | Description | Range |
|---------|------|-------------|-------|
| 0 | Semantic Similarity | Word overlap between answer and question | 0-1 |
| 1 | Keyword Matching | Presence of important keywords | 0-1 |
| 2 | BM25 Score | Text relevance scoring | 0-1 |
| 3 | Structure | Number of sentences and organization | 0-1 |
| 4 | Sentiment | Positive/negative word count | 0-1 |
| 5 | Word Normalization | Answer length appropriateness | 0-1 |
| 6 | Has Examples | Binary flag (0 or 1) | 0-1 |
| 7 | Has Numbers | Binary flag (0 or 1) | 0-1 |
| 8 | Keyword Density | Unique word ratio | 0-1 |

**Example features array**:
```
[0.65, 0.78, 0.82, 0.70, 0.75, 0.85, 1.0, 0.0, 0.68]
```

### Step 4: Call Python ML API

`MLIntegrationService` calls the Python API:

```java
MLPredictionRequest request = MLPredictionRequest.builder()
    .features(features)
    .build();

MLPredictionResponse response = restTemplate.postForObject(
    "http://localhost:5000/predict",
    request,
    MLPredictionResponse.class
);
```

**Request sent to Python API**:
```json
{
  "features": [0.65, 0.78, 0.82, 0.70, 0.75, 0.85, 1.0, 0.0, 0.68]
}
```

### Step 5: Python ML API Prediction

Python Flask receives the request and processes:

```python
@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    features = data.get('features')
    
    # Load pre-trained model
    model = joblib.load('model_data/rf_model.pkl')
    
    # Get predictions from all trees
    X = np.array(features).reshape(1, -1)
    predictions = []
    for estimator in model.estimators_:
        predictions.append(estimator.predict(X)[0])
    
    # Calculate statistics
    prediction = float(model.predict(X)[0])
    std_dev = float(np.std(predictions))
    min_score = float(np.min(predictions))
    max_score = float(np.max(predictions))
    
    return jsonify({
        "prediction": prediction,
        "stdDev": std_dev,
        "min": min_score,
        "max": max_score
    })
```

**Response from Python API**:
```json
{
  "prediction": 7.8,
  "stdDev": 0.45,
  "min": 7.2,
  "max": 8.5
}
```

### Step 6: Store and Return Response

Java backend receives the score and saves to database:

```java
// Save answer with score
Answer answer = Answer.builder()
    .user(user)
    .question(question)
    .answerText(answerText)
    .score(response.getPrediction())  // 7.8
    .feedback(generateFeedback(score))
    .mlFeatures(Arrays.toString(features))
    .build();

answerRepository.save(answer);
```

**Final Response to Frontend**:
```json
{
  "success": true,
  "message": "Answer submitted and evaluated successfully",
  "data": {
    "id": 1,
    "questionText": "Explain polymorphism",
    "answerText": "Polymorphism allows objects...",
    "score": 7.8,
    "feedback": "Good answer with clear understanding. Try to add more examples.",
    "submittedAt": "2024-04-20T15:45:30"
  },
  "code": 201
}
```

---

## Setting Up the Python ML API

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 3. Train the Model (One-time setup)

```bash
python train.py
```

Output:
```
Generating synthetic data relative to the dataset size...
Training RandomForestRegressor on 6000 samples...
Training complete. Model saved to model_data/rf_model.pkl
```

### 4. Start Flask Server

```bash
python app.py
```

Output:
```
Starting ML Backend Server on http://localhost:5000
```

### 5. Test ML API

```bash
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "features": [0.65, 0.78, 0.82, 0.70, 0.75, 0.85, 1.0, 0.0, 0.68]
  }'
```

Response:
```json
{
  "prediction": 7.8,
  "stdDev": 0.45,
  "min": 7.2,
  "max": 8.5
}
```

---

## Java Backend ML Integration Code

### MLIntegrationService

```java
@Slf4j
@Service
public class MLIntegrationService {

    @Autowired
    private RestTemplate restTemplate;

    @Value("${ml.api.url:http://localhost:5000}")
    private String mlApiUrl;

    public Double getPredictionScore(double[] features) {
        log.info("Calling ML API with features");
        try {
            MLPredictionRequest request = MLPredictionRequest.builder()
                    .features(features)
                    .build();

            MLPredictionResponse response = restTemplate.postForObject(
                    mlApiUrl + "/predict",
                    request,
                    MLPredictionResponse.class
            );

            if (response != null && response.getError() == null) {
                return response.getPrediction();
            } else {
                log.error("ML API error");
                return 5.0; // Fallback
            }
        } catch (Exception ex) {
            log.error("Error calling ML API: {}", ex.getMessage());
            return 5.0; // Fallback
        }
    }
}
```

### Feature Extraction Example

```java
private double[] extractFeaturesFromAnswer(String answerText, Question question) {
    double[] features = new double[9];

    // Feature 0: Semantic Similarity
    features[0] = calculateSemanticSimilarity(answerText, question.getQuestionText());

    // Feature 1: Keyword Matching
    features[1] = calculateKeywordMatching(answerText);

    // ... Extract remaining 7 features ...

    return features;
}
```

---

## Configuration Files

### Java Backend: application.properties

```properties
# ML API Configuration
ml.api.url=http://localhost:5000
```

### Python Backend: Flask Server Config

```python
# app.py
app = Flask(__name__)
CORS(app)  # Enable CORS

model_path = os.path.join("model_data", "rf_model.pkl")
model = joblib.load(model_path)
```

---

## Error Handling

### Java Backend Handling ML API Errors

```java
public Double getPredictionScore(double[] features) {
    try {
        // Call ML API
        MLPredictionResponse response = restTemplate.postForObject(
                mlApiUrl + "/predict",
                request,
                MLPredictionResponse.class
        );
        
        if (response != null && response.getError() == null) {
            return response.getPrediction();
        }
    } catch (RestClientException ex) {
        log.error("ML API connection failed: {}", ex.getMessage());
    } catch (Exception ex) {
        log.error("Unexpected error: {}", ex.getMessage());
    }
    
    // Fallback to default score
    return 5.0;
}
```

### Scenarios:
1. **ML API is down**: Returns 5.0 (middle score)
2. **Invalid features**: Python API returns error, Java uses fallback
3. **Network timeout**: Java catches exception, returns fallback
4. **Malformed response**: Returns default score

---

## Testing the Integration

### 1. Start Python ML API

```bash
cd backend
python app.py
```

### 2. Start Java Backend

```bash
cd java-backend
mvn spring-boot:run
```

### 3. Test End-to-End Flow

```bash
# Register user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123"
  }'

# Login to get token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'

# Copy token from response

# Submit answer (uses ML API internally)
curl -X POST http://localhost:8080/api/answers/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "questionId": 1,
    "answerText": "This is a detailed answer about polymorphism..."
  }'
```

---

## ML Model Details

### Model Type: Random Forest Regressor

```
- Estimators: 40
- Max Depth: 8
- Min Samples Split: 6
- Random State: 42
```

### Training Data

- Synthetic data generated from question CSV
- 4 variants per question (6000+ total samples)
- 4 tiers representing answer quality:
  - Tier 0: Low-quality answers
  - Tier 1: Average answers
  - Tier 2: Good answers
  - Tier 3: Excellent answers

### Model Output

- **Range**: 0 to 10
- **Mean**: Approximately 5.0
- **Std Dev**: Approximately 2.5
- **Distribution**: Bimodal (peaks at low and high quality)

---

## Performance Considerations

### Response Time Breakdown

```
User submits answer
    ↓ (0ms)
Feature extraction: ~50ms
    ↓
ML API call: ~100-200ms
    ↓
Database save: ~50ms
    ↓
Total: ~200-300ms
```

### Optimization Tips

1. **Feature Extraction**: Parallelize feature calculations
2. **Caching**: Cache model predictions for identical features
3. **Async Processing**: Use async/await for non-blocking calls
4. **Connection Pooling**: Configured with HikariCP

---

## Troubleshooting

### Issue: "ML API connection refused"

**Solution**:
```bash
# Verify Python API is running
netstat -an | grep 5000

# Check if port is in use
lsof -i :5000

# Verify ml.api.url in application.properties
ml.api.url=http://localhost:5000
```

### Issue: "Invalid features array"

**Solution**:
- Ensure 9 features are extracted
- All features should be in range [0, 1]
- Check feature extraction logic

### Issue: "Model file not found"

**Solution**:
```bash
cd backend
python train.py  # Regenerate model
```

---

## Future Enhancements

1. **Model Versioning**: Support multiple ML models
2. **A/B Testing**: Compare different models
3. **Feature Engineering**: More sophisticated feature extraction
4. **Model Retraining**: Periodic model updates with new data
5. **Performance Metrics**: Track ML prediction accuracy
6. **Distributed ML**: Use cloud ML services (AWS SageMaker, Google Cloud ML)

---

**Version**: 1.0.0  
**Last Updated**: April 2024
