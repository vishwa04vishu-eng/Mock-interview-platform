# Project Overview & Architecture

## Mock Interview Platform - Java + Python ML Integration

A **production-level, full-stack mock interview platform** that combines:
- **React Frontend** for user interface
- **Java Spring Boot Backend** for business logic and data management
- **Python Flask + ML** for intelligent answer evaluation

This project demonstrates enterprise-grade backend development suitable for a **Java Developer role**.

---

## Executive Summary

### What This Project Does

Users practice technical interviews by:
1. Answering interview questions
2. Getting AI-powered feedback on their answers
3. Viewing their performance history
4. Tracking improvement over time

### Technology Highlights

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | React 18 | Modern, reactive UI |
| Backend | Spring Boot 3.1 | Enterprise framework |
| Database | MySQL 8 | Reliable persistence |
| ML/AI | Python + Random Forest | Answer evaluation |
| Auth | JWT | Stateless security |
| HTTP | REST API | Standard web protocol |

---

## Architecture Overview

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────┐
│                    User (Browser)                           │
│            http://localhost:5173 (React App)                │
└────────────────┬─────────────────────────────────────────────┘
                 │
                 │ HTTPS/HTTP
                 │ JWT in Headers
                 │
┌────────────────▼─────────────────────────────────────────────┐
│         Java Spring Boot Backend (Port 8080)                │
│                                                              │
│ ┌──────────────────────────────────────────────────────┐   │
│ │ REST API Endpoints                                    │   │
│ │  • Auth (Register/Login)                             │   │
│ │  • Questions (CRUD)                                  │   │
│ │  • Answers (Submit/History)                          │   │
│ └────────────────┬─────────────────────────────────────┘   │
│                  │                                          │
│ ┌────────────────▼─────────────────────────────────────┐   │
│ │ Service Layer                                        │   │
│ │  • AuthService → JWT validation                      │   │
│ │  • QuestionService → Question management             │   │
│ │  • AnswerService → Feature extraction + ML call     │   │
│ │  • MLIntegrationService → Python API interface       │   │
│ └────────────────┬─────────────────────────────────────┘   │
│                  │                                          │
│ ┌────────────────▼─────────────────────────────────────┐   │
│ │ Data Access Layer                                    │   │
│ │  • UserRepository                                    │   │
│ │  • QuestionRepository                                │   │
│ │  • AnswerRepository                                  │   │
│ │  • JPA/Hibernate ORM                                 │   │
│ └────────────────┬─────────────────────────────────────┘   │
│                  │                                          │
│ ┌────────────────▼─────────────────────────────────────┐   │
│ │ MySQL Database (Port 3306)                          │   │
│ │  • users table                                       │   │
│ │  • questions table                                   │   │
│ │  • answers table                                     │   │
│ └──────────────────────────────────────────────────────┘   │
└────────────────┬────────────────────────────────────────────┘
                 │
                 │ HTTP + Feature Array
                 │ ML API Call
                 │
┌────────────────▼────────────────────────────────────────────┐
│        Python Flask ML API (Port 5000)                      │
│                                                              │
│ ┌──────────────────────────────────────────────────────┐   │
│ │ POST /predict                                        │   │
│ │  Input: 9 numerical features                         │   │
│ │  Output: Prediction score (0-10)                     │   │
│ └────────────────┬─────────────────────────────────────┘   │
│                  │                                          │
│ ┌────────────────▼─────────────────────────────────────┐   │
│ │ ML Model: Random Forest Regressor                    │   │
│ │  • 40 estimators                                     │   │
│ │  • Trained on 6000+ synthetic samples               │   │
│ │  • Predicts answer quality 0-10                      │   │
│ └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

### Layered Architecture (Java Backend)

```
┌─────────────────────────────────────────┐
│      Presentation Layer                 │
│  REST Controllers                       │
│  • AuthController                       │
│  • QuestionController                   │
│  • AnswerController                     │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│      Business Logic Layer               │
│  Service Classes                        │
│  • AuthService                          │
│  • QuestionService                      │
│  • AnswerService                        │
│  • MLIntegrationService                 │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│      Data Access Layer                  │
│  Repository Interfaces (JPA)            │
│  • UserRepository                       │
│  • QuestionRepository                   │
│  • AnswerRepository                     │
│  • Hibernate ORM                        │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│      Database Layer                     │
│  MySQL 8.0                              │
│  • users                                │
│  • questions                            │
│  • answers                              │
└─────────────────────────────────────────┘
```

---

## Project Folder Structure

```
mock-interview-platform/
│
├── java-backend/                         # ← NEW: Java Backend
│   ├── pom.xml                           # Maven dependencies
│   ├── README.md                         # Documentation
│   ├── API_DOCUMENTATION.md              # API reference
│   ├── INTEGRATION_GUIDE.md              # ML integration details
│   ├── SETUP_GUIDE.md                    # Installation guide
│   ├── QUICK_REFERENCE.md                # Quick start guide
│   │
│   └── src/main/java/com/interview/platform/
│       ├── MockInterviewPlatformApplication.java  # Main class
│       ├── controller/                   # REST Endpoints
│       │   ├── AuthController.java
│       │   ├── QuestionController.java
│       │   └── AnswerController.java
│       ├── service/                      # Business logic
│       │   ├── AuthService.java
│       │   ├── QuestionService.java
│       │   ├── AnswerService.java
│       │   └── MLIntegrationService.java
│       ├── repository/                   # Data access
│       │   ├── UserRepository.java
│       │   ├── QuestionRepository.java
│       │   └── AnswerRepository.java
│       ├── entity/                       # Database models
│       │   ├── User.java
│       │   ├── Question.java
│       │   └── Answer.java
│       ├── dto/                          # Request/Response objects
│       │   ├── UserRegisterRequest.java
│       │   ├── UserLoginRequest.java
│       │   ├── AuthResponse.java
│       │   ├── QuestionResponse.java
│       │   ├── SubmitAnswerRequest.java
│       │   ├── AnswerResponse.java
│       │   ├── InterviewHistory.java
│       │   ├── MLPredictionRequest.java
│       │   ├── MLPredictionResponse.java
│       │   └── ApiResponse.java
│       ├── security/                     # JWT & Authentication
│       │   ├── JwtTokenProvider.java
│       │   ├── JwtAuthenticationFilter.java
│       │   └── CustomUserDetailsService.java
│       ├── exception/                    # Error handling
│       │   ├── GlobalExceptionHandler.java
│       │   ├── ResourceNotFoundException.java
│       │   └── BusinessException.java
│       └── config/                       # Configuration
│           ├── SecurityConfig.java
│           └── RestTemplateConfig.java
│
│   └── src/main/resources/
│       └── application.properties        # Spring config
│
├── backend/                              # Existing: Python ML API
│   ├── app.py                            # Flask server
│   ├── train.py                          # Model training
│   ├── requirements.txt                  # Python dependencies
│   └── model_data/
│       └── rf_model.pkl                  # Trained ML model
│
├── src/                                  # Existing: React components
├── public/                               # Existing: Static files
├── package.json                          # Existing: Node dependencies
└── README.md                             # Existing: Project docs
```

---

## Data Flow: Answer Submission

### Flow Diagram

```
1. USER SUBMITS ANSWER
   ├─ Frontend: POST /api/answers/submit
   ├─ Payload: { questionId: 1, answerText: "..." }
   └─ Header: Authorization: Bearer <JWT_TOKEN>

2. JAVA BACKEND RECEIVES
   ├─ AnswerController.submitAnswer()
   ├─ JWT validated by JwtAuthenticationFilter
   └─ Extract current user from token

3. EXTRACT FEATURES
   ├─ AnswerService.extractFeaturesFromAnswer()
   ├─ Calculate 9 features:
   │  ├─ Semantic similarity (word overlap)
   │  ├─ Keyword matching
   │  ├─ BM25 score
   │  ├─ Answer structure
   │  ├─ Sentiment analysis
   │  ├─ Word normalization
   │  ├─ Has examples? (1/0)
   │  ├─ Has numbers? (1/0)
   │  └─ Keyword density
   └─ Result: [0.65, 0.78, 0.82, 0.70, 0.75, 0.85, 1.0, 0.0, 0.68]

4. CALL ML API
   ├─ MLIntegrationService.getPredictionScore()
   ├─ RestTemplate.postForObject()
   ├─ URL: http://localhost:5000/predict
   └─ Request: { "features": [0.65, 0.78, ...] }

5. PYTHON ML MODEL PREDICTS
   ├─ Flask receives features
   ├─ Load Random Forest model
   ├─ Get predictions from 40 trees
   ├─ Calculate mean and std dev
   └─ Response: { "prediction": 7.8, "stdDev": 0.45, ... }

6. STORE IN DATABASE
   ├─ Create Answer entity
   ├─ user_id: from token
   ├─ question_id: from request
   ├─ score: 7.8 (from ML)
   ├─ feedback: auto-generated
   ├─ answer_text: user's answer
   └─ Save to MySQL answers table

7. RETURN TO FRONTEND
   └─ Response: { "success": true, "data": { "score": 7.8, "feedback": "Good..." } }

8. FRONTEND DISPLAYS
   ├─ Show score on UI
   ├─ Display feedback
   ├─ Update history
   └─ User sees evaluation
```

---

## Key Features Explained

### 1. Authentication (JWT)

**Security Flow**:
```
User enters credentials
    ↓
AuthService.login() → Validates password (BCrypt)
    ↓
JwtTokenProvider.generateToken() → Creates JWT token
    ↓
Returns token to client
    ↓
Client stores token (localStorage/sessionStorage)
    ↓
On each request → Include "Authorization: Bearer <token>"
    ↓
JwtAuthenticationFilter validates token
    ↓
Request proceeds or rejected
```

**Token Contents** (JWT):
```
Header: { alg: "HS512", typ: "JWT" }
Payload: { sub: "user@email.com", iat: 1712250000, exp: 1712336400 }
Signature: HMACSHA512(header.payload, secret)
```

### 2. Feature Extraction for ML

**How answers are converted to numbers**:

```
User Answer: "Polymorphism allows objects to take multiple forms 
through method overloading and overriding. For example, a Shape 
class can have draw() methods in different subclasses."

Feature Extraction:
├─ Feature[0]: Semantic Similarity = 0.65
│  └─ Measure: Keywords from question appear in answer
│
├─ Feature[1]: Keyword Matching = 0.78
│  └─ Measure: Count of important keywords present
│
├─ Feature[2]: BM25 Score = 0.82
│  └─ Measure: Text relevance formula
│
├─ Feature[3]: Structure = 0.70
│  └─ Measure: Number of sentences (well-formed?)
│
├─ Feature[4]: Sentiment = 0.75
│  └─ Measure: Positive vs negative words
│
├─ Feature[5]: Word Normalization = 0.85
│  └─ Measure: Answer length appropriateness (50-300 words optimal)
│
├─ Feature[6]: Has Examples = 1.0
│  └─ Measure: Binary - contains "for example"? YES
│
├─ Feature[7]: Has Numbers = 0.0
│  └─ Measure: Binary - contains numbers? NO
│
└─ Feature[8]: Keyword Density = 0.68
   └─ Measure: Unique words ratio (vocabulary richness)

Final Array: [0.65, 0.78, 0.82, 0.70, 0.75, 0.85, 1.0, 0.0, 0.68]
             ↓
        ML Model Input
             ↓
    Random Forest Regressor
             ↓
      Prediction: 7.8/10
```

### 3. ML Model Evaluation

**Random Forest Prediction Process**:
```
Input: [0.65, 0.78, 0.82, 0.70, 0.75, 0.85, 1.0, 0.0, 0.68]

Pass through 40 decision trees (estimators)
├─ Tree 1 → predicts: 7.5
├─ Tree 2 → predicts: 8.2
├─ Tree 3 → predicts: 7.9
├─ ...
└─ Tree 40 → predicts: 7.7

Aggregate predictions:
├─ Mean: (7.5 + 8.2 + 7.9 + ... + 7.7) / 40 = 7.8
├─ Std Dev: √(variance of predictions) = 0.45
├─ Min: 7.2 (lowest prediction)
└─ Max: 8.5 (highest prediction)

Return: { prediction: 7.8, stdDev: 0.45, min: 7.2, max: 8.5 }

Score interpretation:
├─ 8.5-10.0 → "Excellent! Well-structured and comprehensive."
├─ 7.0-8.5 → "Good answer with clear understanding."
├─ 5.5-7.0 → "Decent answer, but could be improved."
├─ 4.0-5.5 → "Answer needs improvement."
└─ 0-4.0 → "Needs significant improvement."
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL (BCrypt hashed),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Questions Table
```sql
CREATE TABLE questions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  question_text TEXT NOT NULL,
  category VARCHAR(100) NOT NULL (e.g., "OOP", "DSA", "System Design"),
  difficulty VARCHAR(50) NOT NULL (e.g., "Easy", "Medium", "Hard"),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Answers Table
```sql
CREATE TABLE answers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  answer_text TEXT NOT NULL,
  score DOUBLE NOT NULL (0.0-10.0),
  feedback TEXT,
  ml_features TEXT (JSON string of 9 features),
  submitted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (question_id) REFERENCES questions(id),
  INDEX idx_user_id (user_id),
  INDEX idx_question_id (question_id),
  INDEX idx_submitted_at (submitted_at)
);
```

**Sample Data**:
```
Users:
├─ ID:1, Email: john@example.com, Name: John Doe
└─ ID:2, Email: jane@example.com, Name: Jane Smith

Questions:
├─ ID:1, Text: "Explain polymorphism", Category: OOP, Difficulty: Medium
├─ ID:2, Text: "Design URL shortener", Category: System Design, Difficulty: Hard
└─ ID:3, Text: "What is REST?", Category: Concepts, Difficulty: Easy

Answers:
├─ ID:1, User:1, Q:1, Score:7.8, Submitted: 2024-04-20 15:45:30
└─ ID:2, User:1, Q:2, Score:6.5, Submitted: 2024-04-20 16:20:15
```

---

## API Endpoints Summary

### Authentication (Public)
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Get JWT token

### Questions (Public)
- `GET /api/questions` - All questions
- `GET /api/questions/{id}` - One question
- `GET /api/questions/category/{cat}` - By category
- `GET /api/questions/difficulty/{diff}` - By difficulty

### Answers (Protected)
- `POST /api/answers/submit` - Submit & evaluate answer
- `GET /api/answers/history` - User's interview history
- `GET /api/answers/{id}` - Specific answer details

---

## Technologies Used

### Backend (Java)
```
Spring Boot 3.1.5
  ├─ Spring Web (REST APIs)
  ├─ Spring Data JPA (Database access)
  ├─ Spring Security (Authentication)
  └─ Spring DevTools (Development)

JWT (JJWT 0.12.3)
  ├─ Token generation
  ├─ Token validation
  └─ Claims extraction

MySQL Connector 8.0.33
  └─ Database driver

Lombok
  └─ Reduce boilerplate code

Hibernate
  └─ ORM (Object-Relational Mapping)
```

### ML Backend (Python)
```
Flask 3.0.0
  ├─ Web framework
  └─ REST API routing

scikit-learn 1.3.2
  ├─ Random Forest model
  └─ ML algorithms

numpy 1.26.2
  └─ Numerical computations

joblib 1.3.2
  └─ Model serialization

Flask-CORS 4.0.0
  └─ Cross-origin requests
```

### Frontend (React)
```
React 18
  ├─ UI components
  └─ State management

Vite
  └─ Build tool

Axios/Fetch
  └─ HTTP client
```

---

## Design Patterns Used

### 1. **Layered Architecture**
- Separation of concerns (Controllers → Services → Repositories)
- Each layer has specific responsibility
- Easy to test and maintain

### 2. **MVC Pattern**
- Model: Entities (User, Question, Answer)
- View: REST API responses (DTOs)
- Controller: REST Controllers

### 3. **DTO Pattern**
- Data Transfer Objects for requests/responses
- Decouples internal entities from API contracts
- Input validation at DTO level

### 4. **Repository Pattern**
- Data access abstraction
- Using JPA Repository interfaces
- Easy to switch databases later

### 5. **Service Layer Pattern**
- Business logic centralized
- Reusable across controllers
- Easy to unit test

### 6. **Strategy Pattern**
- Different feature extraction strategies
- Pluggable ML model integration

### 7. **Factory Pattern**
- DTOs creation
- Entity building with Builder pattern (Lombok)

### 8. **Singleton Pattern**
- Spring Beans are singletons
- Service and Repository beans

---

## Security Implementation

### 1. Authentication Flow
```
User Credentials
    ↓
BCrypt Password Hashing
    ↓
JWT Token Generation (HS512 algorithm)
    ↓
Token includes: user email, issued time, expiration (24 hours)
    ↓
Stored in client (localStorage)
    ↓
Sent in Authorization header on each request
    ↓
JwtAuthenticationFilter validates signature
    ↓
Request authorized or rejected
```

### 2. Password Security
```
Plain password: "SecurePass123"
    ↓
BCrypt hashing (10 salt rounds)
    ↓
Stored: "$2a$10$N9qo8uLOickgx2ZMRZoMyu4jCKwIB6DY..."
    ↓
On login: Verify plain password against hash
    ↓
Hash never stored in plain text
```

### 3. Protected Endpoints
```
Public:
├─ /api/auth/register
├─ /api/auth/login
└─ /api/questions/**

Protected (Require JWT):
├─ /api/answers/submit
├─ /api/answers/history
└─ /api/answers/{id}
```

### 4. CORS Configuration
```properties
Allowed Origins:
├─ http://localhost:3000
└─ http://localhost:5173

Allowed Methods: GET, POST, PUT, DELETE, OPTIONS
Allowed Headers: All
Credentials: true (for cookies)
```

---

## Performance Optimization

### Database
```
Indexes:
├─ PRIMARY KEY on id
├─ UNIQUE on email
└─ FOREIGN KEY indexes on user_id, question_id

Query optimization:
├─ Lazy loading for relationships
├─ Batch loading for multiple entities
└─ Connection pooling (HikariCP)
```

### Java Backend
```
Caching:
├─ Question data (less frequently changed)
├─ User session in JWT

Async processing:
├─ Non-blocking RestTemplate for ML API
└─ Parallel requests where applicable

Resource pooling:
├─ Database connection pool (20 max)
└─ HTTP connection pool
```

### Python ML
```
Model optimization:
├─ Cached model in memory
├─ Pre-trained (no on-demand training)
└─ Efficient numpy operations

Response caching:
├─ Same features → Same prediction
└─ Could implement Redis cache
```

---

## Testing Strategy

### Unit Tests
```
Service Layer:
├─ AuthServiceTest
├─ QuestionServiceTest
├─ AnswerServiceTest
└─ MLIntegrationServiceTest

Mock dependencies using Mockito
```

### Integration Tests
```
Controller Layer:
├─ AuthControllerTest
├─ QuestionControllerTest
└─ AnswerControllerTest

Test with MockMvc, in-memory database
```

### End-to-End Tests
```
Full flow testing:
├─ Register → Login → Get Questions → Submit Answer → View History
└─ Test with real database and ML API
```

---

## Monitoring & Logging

### Log Levels
```
DEBUG: Feature extraction details, ML API calls
INFO: User actions (login, registration, submissions)
WARN: Non-critical errors (ML API slowdown)
ERROR: Critical errors (database errors, exceptions)
```

### Metrics to Track
```
├─ API response times
├─ Database query performance
├─ ML model prediction accuracy
├─ User engagement (submissions/day)
└─ Error rates
```

---

## Production Deployment

### Environment Configuration
```
Development:
├─ spring.jpa.hibernate.ddl-auto=update
├─ logging.level=DEBUG
└─ CORS: localhost only

Production:
├─ spring.jpa.hibernate.ddl-auto=validate
├─ logging.level=INFO
├─ CORS: production domains
└─ JWT secret: Strong random string
```

### Deployment Steps
```
1. Build JAR: mvn clean package -DskipTests
2. Configure application-prod.properties
3. Set environment variables (DB, JWT secret)
4. Run: java -jar app.jar --spring.profiles.active=prod
5. Use reverse proxy (nginx)
6. SSL/TLS encryption
7. Monitor with ELK stack or CloudWatch
```

---

## Resume Value

### What This Project Demonstrates

✅ **Backend Development**:
- Spring Boot mastery (MVC, security, ORM)
- RESTful API design and best practices
- Authentication & authorization (JWT)
- Database design and optimization

✅ **Architecture**:
- Layered architecture (Controller → Service → Repository)
- Design patterns (DTO, Repository, Service, Factory)
- Separation of concerns
- Scalable structure

✅ **Integration**:
- Third-party API integration (ML API)
- RestTemplate for HTTP communication
- Error handling and fallback strategies
- Asynchronous processing

✅ **Security**:
- JWT implementation
- Password hashing (BCrypt)
- CORS configuration
- Input validation

✅ **Best Practices**:
- Clean code principles
- Exception handling
- Logging and monitoring
- Configuration management

✅ **Testing & Quality**:
- Unit testing
- Integration testing
- Exception scenarios

---

## Quick Statistics

| Metric | Value |
|--------|-------|
| Java Files | 25+ |
| Lines of Java Code | 3000+ |
| API Endpoints | 10 |
| Database Tables | 3 |
| ML Features | 9 |
| Test Coverage (Potential) | 80%+ |
| JWT Expiration | 24 hours |
| ML Model Estimators | 40 |
| Training Samples | 6000+ |
| Database Indexes | 5+ |

---

## Learning Outcomes

After studying this project, you'll understand:

1. **Spring Boot**: Full application development
2. **REST APIs**: Endpoint design and implementation
3. **Security**: JWT, BCrypt, CORS
4. **Database**: JPA, Hibernate, MySQL
5. **Authentication**: Token-based auth flow
6. **Third-party Integration**: Calling external APIs
7. **Error Handling**: Centralized exception handling
8. **Architecture**: Layered design patterns
9. **ML Integration**: Feature engineering, API calls
10. **Best Practices**: Clean code, SOLID principles

---

## Next Steps for Enhancement

### Phase 1: Features
- Real-time feedback with WebSockets
- Interview sessions with time limits
- Performance analytics dashboard
- Leaderboard system

### Phase 2: ML
- Custom ML model training
- Model versioning and A/B testing
- Advanced NLP for semantic analysis
- Real-time model updates

### Phase 3: Infrastructure
- Microservices architecture
- Kubernetes deployment
- Caching layer (Redis)
- Message queue (RabbitMQ)

### Phase 4: Scaling
- Database sharding
- Load balancing
- CDN for static assets
- Distributed tracing

---

## Conclusion

This **Mock Interview Platform** is a **production-grade, enterprise-level project** that demonstrates:
- Advanced Java/Spring Boot skills
- Full-stack development capability
- ML integration knowledge
- Architectural expertise
- Best practices and clean code

Perfect for showcasing in:
- Resume/Portfolio
- Job interviews
- GitHub portfolio
- Technical discussions
- Portfolio website

---

**Project Version**: 1.0.0  
**Created**: April 2024  
**Status**: Production-Ready  
**Maintenance**: Active
