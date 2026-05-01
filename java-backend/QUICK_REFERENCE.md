# Quick Reference Guide

## Quick Start (5 Minutes)

### Terminal 1: Python ML API
```bash
cd mock-interview-platform/backend
python app.py
# Now running on http://localhost:5000
```

### Terminal 2: Java Backend  
```bash
cd java-backend
mvn spring-boot:run
# Now running on http://localhost:8080
```

### Terminal 3: React Frontend
```bash
cd mock-interview-platform
npm run dev
# Now running on http://localhost:5173 or http://localhost:3000
```

---

## Key Ports
- **Frontend**: 3000 or 5173
- **Java Backend**: 8080
- **Python ML API**: 5000
- **MySQL**: 3306

---

## API Quick Reference

### Authentication
```bash
# Register
POST /api/auth/register
{
  "name": "John",
  "email": "john@example.com",
  "password": "Pass123"
}

# Login
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "Pass123"
}
```

### Questions
```bash
# Get all questions
GET /api/questions

# Get by category
GET /api/questions/category/OOP

# Get by difficulty
GET /api/questions/difficulty/Medium
```

### Answers (Requires JWT Token)
```bash
# Submit answer (calls ML API)
POST /api/answers/submit
Headers: Authorization: Bearer <token>
{
  "questionId": 1,
  "answerText": "Your answer here..."
}

# Get history
GET /api/answers/history
Headers: Authorization: Bearer <token>
```

---

## Database Schema

### Users
```sql
id | name | email | password | created_at | updated_at
```

### Questions
```sql
id | question_text | category | difficulty | description | created_at
```

### Answers
```sql
id | user_id | question_id | answer_text | score | feedback | submitted_at
```

---

## File Locations

### Java Backend
- **Controllers**: `src/main/java/.../controller/`
- **Services**: `src/main/java/.../service/`
- **Entities**: `src/main/java/.../entity/`
- **DTOs**: `src/main/java/.../dto/`
- **Security**: `src/main/java/.../security/`
- **Config**: `src/main/resources/application.properties`

### Python Backend
- **App**: `backend/app.py`
- **Model**: `backend/model_data/rf_model.pkl`
- **Training**: `backend/train.py`
- **Dependencies**: `backend/requirements.txt`

---

## Common Tasks

### Add New Question
```sql
INSERT INTO questions (question_text, category, difficulty, created_at)
VALUES ('Your question?', 'OOP', 'Medium', NOW());
```

### Reset Database
```sql
DROP DATABASE mock_interview_db;
CREATE DATABASE mock_interview_db;
```

### Retrain ML Model
```bash
cd backend
python train.py
```

### View Application Logs
- Java: Check terminal where `mvn spring-boot:run` is running
- Python: Check terminal where `python app.py` is running

---

## Feature Extraction (ML Integration)

9 features extracted from answer:
1. Semantic Similarity
2. Keyword Matching
3. BM25 Score
4. Structure
5. Sentiment
6. Word Normalization
7. Has Examples (0/1)
8. Has Numbers (0/1)
9. Keyword Density

**ML Output**: Score 0-10

---

## Security

- **Authentication**: JWT Token-based
- **Token Expiry**: 24 hours
- **Password**: BCrypt hashed
- **Secret**: Stored in `application.properties`

---

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Port in use | `lsof -i :PORT` then `kill -9 PID` |
| MySQL connection failed | Start MySQL: `net start MySQL80` |
| ML API error | Check Python server: `curl http://localhost:5000/predict` |
| Build fails | `mvn clean install -X` |
| Token expired | Login again to get new token |

---

## Performance Expectations

| Operation | Time |
|-----------|------|
| Register | 200ms |
| Login | 300ms |
| Submit Answer (with ML) | 200-300ms |
| Get Questions | 100ms |
| Get History | 150ms |

---

## Code Examples

### Register & Login Flow
```bash
# 1. Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"Test123"}'

# 2. Login - copy token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123"}'

# 3. Use token
TOKEN="<copy from login response>"

# 4. Submit answer
curl -X POST http://localhost:8080/api/answers/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"questionId":1,"answerText":"My answer..."}'
```

---

## Useful Commands

### Maven
```bash
mvn clean install           # Build
mvn spring-boot:run         # Run
mvn test                    # Test
mvn dependency:tree         # View dependencies
```

### Git
```bash
git status                  # Check status
git add .                   # Stage changes
git commit -m "message"     # Commit
git push origin main        # Push
```

### MySQL
```bash
mysql -u root -p                    # Connect
CREATE DATABASE name;               # Create DB
USE database_name;                  # Use DB
SHOW TABLES;                        # List tables
SELECT * FROM table_name;           # View data
```

### Python
```bash
pip install package                # Install
pip freeze > requirements.txt       # Export dependencies
python file.py                      # Run script
```

---

## Configuration Quick Settings

### JWT (24 hours)
```properties
app.jwtExpirationInMs=86400000
```

### Database
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/mock_interview_db
spring.datasource.username=root
spring.datasource.password=root
```

### ML API
```properties
ml.api.url=http://localhost:5000
```

---

## Score Feedback Mapping

| Score Range | Feedback |
|------------|----------|
| 8.5 - 10.0 | Excellent! Well-structured and comprehensive. |
| 7.0 - 8.5 | Good answer with clear understanding. Try to add more examples. |
| 5.5 - 7.0 | Decent answer, but could be improved. |
| 4.0 - 5.5 | Answer needs improvement. |
| 0 - 4.0 | Needs significant improvement. |

---

## Project Stats

- **Total Java Files**: 20+
- **Total Python Files**: 3
- **Database Tables**: 3
- **API Endpoints**: 10
- **ML Features**: 9
- **JWT Implementation**: Fully secured

---

## Support & Docs

- **README**: `java-backend/README.md`
- **API Docs**: `java-backend/API_DOCUMENTATION.md`
- **Integration**: `java-backend/INTEGRATION_GUIDE.md`
- **Setup**: `java-backend/SETUP_GUIDE.md`

---

**Quick Reference v1.0**
