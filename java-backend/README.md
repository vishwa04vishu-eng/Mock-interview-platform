# Mock Interview Platform - Java Backend

A production-level Spring Boot application that serves as the backend for a mock interview platform with ML model integration. This backend integrates with a Python Flask ML API to evaluate interview answers.

## Project Structure

```
java-backend/
├── pom.xml
├── src/main/java/com/interview/platform/
│   ├── MockInterviewPlatformApplication.java (Main class)
│   ├── controller/
│   │   ├── AuthController.java
│   │   ├── QuestionController.java
│   │   └── AnswerController.java
│   ├── service/
│   │   ├── AuthService.java
│   │   ├── QuestionService.java
│   │   ├── AnswerService.java
│   │   └── MLIntegrationService.java
│   ├── repository/
│   │   ├── UserRepository.java
│   │   ├── QuestionRepository.java
│   │   └── AnswerRepository.java
│   ├── entity/
│   │   ├── User.java
│   │   ├── Question.java
│   │   └── Answer.java
│   ├── dto/
│   │   ├── UserRegisterRequest.java
│   │   ├── UserLoginRequest.java
│   │   ├── AuthResponse.java
│   │   ├── QuestionResponse.java
│   │   ├── SubmitAnswerRequest.java
│   │   ├── AnswerResponse.java
│   │   ├── InterviewHistory.java
│   │   ├── MLPredictionRequest.java
│   │   ├── MLPredictionResponse.java
│   │   └── ApiResponse.java
│   ├── security/
│   │   ├── JwtTokenProvider.java
│   │   ├── JwtAuthenticationFilter.java
│   │   └── CustomUserDetailsService.java
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java
│   │   ├── ResourceNotFoundException.java
│   │   └── BusinessException.java
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   └── RestTemplateConfig.java
│   └── util/
└── src/main/resources/
    └── application.properties
```

## Tech Stack

- **Framework**: Spring Boot 3.1.5
- **Language**: Java 17
- **Database**: MySQL 8.0
- **Security**: JWT (JJWT)
- **ORM**: JPA/Hibernate
- **Build**: Maven
- **HTTP Client**: RestTemplate
- **Utilities**: Lombok

## Key Features

1. **User Authentication**
   - JWT-based authentication
   - Secure password hashing with BCrypt
   - Email validation

2. **Question Management**
   - Fetch questions by category
   - Filter by difficulty level
   - Support for multiple categories (DSA, System Design, etc.)

3. **Answer Evaluation**
   - ML model integration for scoring
   - Feature extraction from answers
   - Feedback generation based on score

4. **Interview History**
   - Track user answers and scores
   - View detailed feedback
   - Score trends

5. **ML Integration**
   - Calls Python Flask API for predictions
   - Feature engineering for ML model input
   - Graceful fallback scoring

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+
- Python 3.8+ (for ML API)
- Git

## Setup Instructions

### 1. Database Setup

```sql
CREATE DATABASE mock_interview_db;
USE mock_interview_db;
```

### 2. Clone and Configure

```bash
# Clone the project
git clone <repository-url>
cd java-backend

# Update application.properties with your MySQL credentials
# Edit src/main/resources/application.properties
```

### 3. Build and Run

```bash
# Build the project
mvn clean install

# Run the application
mvn spring-boot:run

# The application will start at http://localhost:8080
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Questions Table
```sql
CREATE TABLE questions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  question_text TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  difficulty VARCHAR(50) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Answers Table
```sql
CREATE TABLE answers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  answer_text TEXT NOT NULL,
  score DOUBLE NOT NULL,
  feedback TEXT,
  ml_features TEXT,
  submitted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (question_id) REFERENCES questions(id)
);
```

## API Endpoints

### Authentication

**POST /api/auth/register**
- Register a new user
- Request: `UserRegisterRequest`
- Response: `ApiResponse<AuthResponse>`

**POST /api/auth/login**
- Login and get JWT token
- Request: `UserLoginRequest`
- Response: `ApiResponse<AuthResponse>`

### Questions

**GET /api/questions**
- Get all questions (no auth required)
- Response: `ApiResponse<List<QuestionResponse>>`

**GET /api/questions/{id}**
- Get question by ID
- Response: `ApiResponse<QuestionResponse>`

**GET /api/questions/category/{category}**
- Get questions by category
- Response: `ApiResponse<List<QuestionResponse>>`

**GET /api/questions/difficulty/{difficulty}**
- Get questions by difficulty
- Response: `ApiResponse<List<QuestionResponse>>`

### Answers

**POST /api/answers/submit**
- Submit and evaluate answer (requires JWT)
- Request: `SubmitAnswerRequest`
- Response: `ApiResponse<AnswerResponse>`

**GET /api/answers/history**
- Get user's interview history (requires JWT)
- Response: `ApiResponse<List<InterviewHistory>>`

**GET /api/answers/{answerId}**
- Get specific answer details (requires JWT)
- Response: `ApiResponse<InterviewHistory>`

## ML Integration

The Java backend calls the Python ML API endpoint `/predict` with features extracted from the answer text.

### ML API Call Flow

1. User submits answer
2. AnswerService extracts 9 features from the answer
3. MLIntegrationService sends features to Python API
4. Python API returns prediction score
5. Score is saved with feedback

### Features Extracted

1. **Semantic Similarity** - Word overlap between answer and question
2. **Keyword Matching** - Presence of important keywords
3. **BM25 Score** - Text relevance scoring
4. **Structure** - Number of sentences and organization
5. **Sentiment** - Positive/negative word count
6. **Word Normalization** - Answer length appropriateness
7. **Has Examples** - Binary flag for examples
8. **Has Numbers** - Binary flag for numerical data
9. **Keyword Density** - Unique word ratio

## Configuration

### JWT Configuration
Edit `application.properties`:
```properties
app.jwtSecret=your-secret-key
app.jwtExpirationInMs=86400000  # 24 hours
```

### ML API Configuration
```properties
ml.api.url=http://localhost:5000
```

### Database Configuration
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/mock_interview_db
spring.datasource.username=root
spring.datasource.password=root
```

## Running Tests

```bash
# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=AuthServiceTest

# Run with coverage
mvn clean test jacoco:report
```

## Security Features

- **JWT Authentication**: All protected endpoints require valid JWT token
- **Password Hashing**: BCrypt encryption for user passwords
- **CORS Configuration**: Allowed origins for frontend communication
- **Input Validation**: Request validation with Jakarta validation annotations
- **Exception Handling**: Centralized error handling with meaningful messages

## Logging

Logging is configured in `application.properties`:
- Root level: INFO
- Application level: DEBUG
- Spring Security: DEBUG

View logs for debugging and monitoring.

## Troubleshooting

### Cannot connect to MySQL
- Verify MySQL is running
- Check credentials in `application.properties`
- Ensure database exists

### ML API returns error
- Verify Python Flask API is running on port 5000
- Check `ml.api.url` in configuration
- Review Python API logs for errors

### JWT token invalid
- Token may have expired
- Verify JWT secret matches between sessions
- Check token format in Authorization header

## Performance Considerations

- Connection pooling configured with HikariCP
- Lazy loading for entity relationships
- Query optimization with proper indexing
- Batch processing for database operations

## Future Enhancements

- Real-time feedback with WebSockets
- Multi-language support
- Advanced analytics and reporting
- Interview performance trends
- Machine learning model improvements
- Caching layer with Redis
- Microservices architecture

## Contributing

1. Create feature branch
2. Commit changes
3. Push to branch
4. Create Pull Request

## License

This project is licensed under the MIT License

## Support

For issues and questions, please create an issue in the repository.

---

**Author**: Java Developer  
**Version**: 1.0.0  
**Last Updated**: April 2024
