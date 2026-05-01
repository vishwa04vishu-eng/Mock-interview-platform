# Setup & Installation Guide

## Complete Setup Instructions for Mock Interview Platform

---

## System Requirements

### Minimum Requirements
- **RAM**: 4GB
- **Disk Space**: 2GB
- **Processor**: Dual-core 2.0 GHz or higher

### Required Software

| Software | Version | Download |
|----------|---------|----------|
| Java | 17+ | https://www.oracle.com/java/technologies/downloads/ |
| Maven | 3.6+ | https://maven.apache.org/download.cgi |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/mysql/ |
| Python | 3.8+ | https://www.python.org/downloads/ |
| Node.js | 14+ | https://nodejs.org/en/download/ |
| Git | 2.0+ | https://git-scm.com/downloads |

---

## Step 1: Project Structure Setup

### 1.1 Clone/Extract Project

```bash
# Navigate to your workspace
cd path/to/workspace

# Project should have this structure:
mock-interview-platform/
├── backend/                    # Python ML Backend
│   ├── app.py
│   ├── train.py
│   ├── requirements.txt
│   └── model_data/
├── java-backend/               # Java Spring Boot Backend
│   ├── pom.xml
│   ├── src/
│   └── README.md
├── public/
├── src/                        # React Frontend
├── package.json
└── README.md
```

---

## Step 2: Database Setup

### 2.1 Install MySQL

Download and install MySQL 8.0 from [https://dev.mysql.com/downloads/mysql/](https://dev.mysql.com/downloads/mysql/)

### 2.2 Start MySQL Service

**Windows**:
```bash
# Using Services
net start MySQL80

# Or use MySQL Shell
mysql -u root -p
```

**macOS**:
```bash
brew services start mysql
```

**Linux**:
```bash
sudo systemctl start mysql
```

### 2.3 Create Database

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE mock_interview_db;

# Verify database creation
SHOW DATABASES;

# Exit
exit;
```

### 2.4 Verify Connection

```bash
mysql -u root -proot -h localhost -D mock_interview_db
```

---

## Step 3: Python ML Backend Setup

### 3.1 Navigate to Backend Directory

```bash
cd mock-interview-platform/backend
```

### 3.2 Create Virtual Environment (Optional but Recommended)

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 3.3 Install Python Dependencies

```bash
pip install -r requirements.txt
```

**Expected output**:
```
Successfully installed Flask-3.0.0 Flask-Cors-4.0.0 scikit-learn-1.3.2 numpy-1.26.2 joblib-1.3.2
```

### 3.4 Train ML Model

```bash
python train.py
```

**Expected output**:
```
Generating synthetic data relative to the dataset size...
Training RandomForestRegressor on 6000 samples...
Training complete. Model saved to model_data/rf_model.pkl
```

**Verify model file exists**:
```bash
ls model_data/
# Should show: rf_model.pkl
```

### 3.5 Start Flask Server

```bash
python app.py
```

**Expected output**:
```
 * Serving Flask app 'app'
 * Running on http://127.0.0.1:5000
 * Press CTRL+C to quit
```

**Keep this terminal running!** The Flask server must be active.

### 3.6 Test ML API

In a new terminal:
```bash
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"features": [0.5, 0.6, 0.7, 0.8, 0.9, 0.5, 1, 0, 0.6]}'
```

**Expected response**:
```json
{
  "prediction": 6.5,
  "stdDev": 0.45,
  "min": 6.0,
  "max": 7.2
}
```

✅ **Python ML Backend is ready!**

---

## Step 4: Java Spring Boot Backend Setup

### 4.1 Navigate to Java Backend

```bash
cd java-backend
```

### 4.2 Configure Database Connection

Edit `src/main/resources/application.properties`:

```properties
# MySQL Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/mock_interview_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=root

# Hibernate
spring.jpa.hibernate.ddl-auto=update

# ML API URL
ml.api.url=http://localhost:5000

# JWT Secret
app.jwtSecret=mySecureSecretKeyForJWTTokenGenerationAndValidationPurpose
app.jwtExpirationInMs=86400000
```

### 4.3 Build Project

```bash
# Clean and build
mvn clean install

# This may take 3-5 minutes on first run
```

**Expected output**:
```
[INFO] BUILD SUCCESS
[INFO] Total time: 2.45 s
```

### 4.4 Run Spring Boot Application

**Option 1: Using Maven**
```bash
mvn spring-boot:run
```

**Option 2: Run JAR file**
```bash
# Build first
mvn clean package

# Run JAR
java -jar target/mock-interview-platform-1.0.0.jar
```

**Expected output**:
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 /\  ___/| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_|\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::
[main] ... : Started MockInterviewPlatformApplication
[main] ... : Tomcat started on port(s): 8080
```

**Keep this terminal running!** The Spring Boot server must be active.

### 4.5 Test Java Backend

In a new terminal:

```bash
# Test health check
curl http://localhost:8080

# Get all questions (should be empty initially)
curl http://localhost:8080/api/questions

# Register user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

✅ **Java Backend is ready!**

---

## Step 5: Frontend Setup (React)

### 5.1 Navigate to Root Directory

```bash
cd mock-interview-platform
```

### 5.2 Install Node Dependencies

```bash
npm install
```

### 5.3 Create .env File

```bash
# Create .env in project root
echo "VITE_API_URL=http://localhost:8080/api" > .env
```

### 5.4 Start Frontend

```bash
npm run dev
```

**Expected output**:
```
  VITE v4.4.0  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

✅ **Frontend is ready!**

---

## Step 6: Verify Complete Setup

### Terminal 1: Python ML API
```bash
cd mock-interview-platform/backend
python app.py
# Running on http://localhost:5000
```

### Terminal 2: Java Backend
```bash
cd mock-interview-platform/java-backend
mvn spring-boot:run
# Running on http://localhost:8080
```

### Terminal 3: React Frontend
```bash
cd mock-interview-platform
npm run dev
# Running on http://localhost:5173
```

### Terminal 4: Testing

```bash
# Test all components are working
curl http://localhost:5000/predict -X POST -H "Content-Type: application/json" -d '{"features": [0.5, 0.6, 0.7, 0.8, 0.9, 0.5, 1, 0, 0.6]}'
curl http://localhost:8080/api/questions
curl http://localhost:3000  # or 5173
```

---

## Step 7: Add Sample Data

### 7.1 Insert Sample Questions

```bash
# Connect to MySQL
mysql -u root -proot mock_interview_db

# Insert sample questions
INSERT INTO questions (question_text, category, difficulty, description, created_at) VALUES
('Explain the concept of polymorphism in OOP', 'OOP', 'Medium', 'A detailed question about polymorphism', NOW()),
('Design a URL shortener system', 'System Design', 'Hard', 'System design interview question', NOW()),
('What is a hash map and how does it work?', 'DSA', 'Medium', 'Data structure question', NOW()),
('Explain the SOLID principles', 'OOP', 'Hard', 'Advanced OOP concepts', NOW()),
('What is REST API?', 'Concepts', 'Easy', 'Basic API concepts', NOW());

# Verify data
SELECT * FROM questions;
exit;
```

---

## Step 8: End-to-End Test

### 8.1 Register User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Response**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "code": 201
}
```

### 8.2 Login User

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "type": "Bearer",
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "code": 200
}
```

**Copy the token for next steps!**

### 8.3 Get Questions

```bash
curl http://localhost:8080/api/questions
```

### 8.4 Submit Answer (Uses ML API)

```bash
# Replace TOKEN with your actual token
TOKEN="your_jwt_token_here"

curl -X POST http://localhost:8080/api/answers/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "questionId": 1,
    "answerText": "Polymorphism is the ability of objects to take on multiple forms. There are compile-time polymorphism through method overloading and runtime polymorphism through method overriding. For example, a Shape class can have overridden methods in Circle and Rectangle subclasses."
  }'
```

**Response** (Score comes from ML API):
```json
{
  "success": true,
  "message": "Answer submitted and evaluated successfully",
  "data": {
    "id": 1,
    "questionText": "Explain the concept of polymorphism in OOP",
    "answerText": "Polymorphism is the ability...",
    "score": 7.8,
    "feedback": "Good answer with clear understanding. Try to add more examples.",
    "submittedAt": "2024-04-20T15:45:30"
  },
  "code": 201
}
```

### 8.5 Get Interview History

```bash
curl http://localhost:8080/api/answers/history \
  -H "Authorization: Bearer $TOKEN"
```

✅ **Complete setup is working!**

---

## Troubleshooting Guide

### Issue: "Connection refused" for MySQL

**Solution**:
```bash
# Check MySQL status
mysql -u root -p

# If not running, start MySQL
# Windows: net start MySQL80
# macOS: brew services start mysql
# Linux: sudo systemctl start mysql
```

### Issue: "Cannot find Flask module"

**Solution**:
```bash
# Reinstall dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

### Issue: "Port already in use"

**Solution**:
```bash
# Find process using port 5000 (Python)
lsof -i :5000
# Find process using port 8080 (Java)
lsof -i :8080
# Find process using port 5173 (React)
lsof -i :5173

# Kill process
kill -9 <PID>
```

### Issue: "Maven build fails"

**Solution**:
```bash
# Clear Maven cache
mvn clean install -X

# Update dependencies
mvn dependency:resolve

# Rebuild
mvn clean package
```

### Issue: "JWT token invalid"

**Solution**:
- Token may have expired (24 hours default)
- Get new token by logging in again
- Check JWT secret in application.properties

### Issue: "ML API returns null prediction"

**Solution**:
- Verify Python server is running on port 5000
- Check features array has exactly 9 values
- Check all values are between 0 and 1

---

## Development Commands

### Java Backend

```bash
# Clean and build
mvn clean build

# Run tests
mvn test

# Generate coverage
mvn clean package jacoco:report

# Run specific test
mvn test -Dtest=AuthServiceTest

# Skip tests
mvn install -DskipTests
```

### Python Backend

```bash
# Lint code
pylint app.py

# Run tests
pytest test_app.py

# Format code
black app.py

# Generate requirements
pip freeze > requirements.txt
```

### React Frontend

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

---

## Performance Tuning

### Java Backend

```properties
# application.properties
spring.jpa.properties.hibernate.jdbc.batch_size=20
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true

# Connection pool
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
```

### MySQL

```sql
-- Create indexes for better query performance
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_answer_user ON answers(user_id);
CREATE INDEX idx_answer_question ON answers(question_id);
```

---

## Production Deployment

### Build JAR for Production

```bash
cd java-backend
mvn clean package -DskipTests
```

### Deploy to Server

```bash
# Copy JAR to server
scp target/mock-interview-platform-1.0.0.jar user@server:/app/

# Run on server
java -jar /app/mock-interview-platform-1.0.0.jar --spring.profiles.active=prod
```

---

## Environment Variables

### Java Backend (.env or system variables)

```
DB_URL=jdbc:mysql://localhost:3306/mock_interview_db
DB_USER=root
DB_PASSWORD=root
JWT_SECRET=your-secret-key
JWT_EXPIRATION=86400000
ML_API_URL=http://localhost:5000
```

### Python Backend (environment.env)

```
FLASK_ENV=production
FLASK_DEBUG=0
MODEL_PATH=model_data/rf_model.pkl
```

---

## Useful Links

- Java Spring Boot Docs: https://spring.io/projects/spring-boot
- Flask Docs: https://flask.palletsprojects.com/
- React Docs: https://react.dev/
- JWT Explained: https://jwt.io/introduction
- MySQL Docs: https://dev.mysql.com/doc/

---

## Summary Checklist

- [ ] Java 17 installed
- [ ] Maven installed
- [ ] MySQL installed and running
- [ ] Python 3.8+ installed
- [ ] Node.js installed
- [ ] Project cloned/extracted
- [ ] Database created
- [ ] Python dependencies installed
- [ ] ML model trained
- [ ] Python server running on :5000
- [ ] Java application properties configured
- [ ] Java application running on :8080
- [ ] Frontend dependencies installed
- [ ] Frontend running on :5173
- [ ] All endpoints tested
- [ ] Sample data added

---

**Setup Version**: 1.0.0  
**Last Updated**: April 2024
