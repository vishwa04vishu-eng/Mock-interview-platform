# API Documentation - Mock Interview Platform

## Base URL
```
http://localhost:8080/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication Endpoints

### 1.1 Register User

**Endpoint**: `POST /auth/register`  
**Access**: Public  
**Description**: Register a new user

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Request Validations**:
- Name: Required, 2-100 characters
- Email: Required, valid email format
- Password: Required, minimum 6 characters

**Response (Success - 201)**:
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

**Response (Error - 400)**:
```json
{
  "success": false,
  "message": "Email already exists",
  "code": 400
}
```

---

### 1.2 Login User

**Endpoint**: `POST /auth/login`  
**Access**: Public  
**Description**: Login user and get JWT token

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNzEyMjUwNDAwLCJleHAiOjE3MTIzMzY4MDB9...",
    "type": "Bearer",
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "code": 200
}
```

**Response (Error - 401)**:
```json
{
  "success": false,
  "message": "Invalid email or password",
  "code": 401
}
```

---

## 2. Question Endpoints

### 2.1 Get All Questions

**Endpoint**: `GET /questions`  
**Access**: Public  
**Description**: Retrieve all interview questions

**Query Parameters**: None

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Questions fetched successfully",
  "data": [
    {
      "id": 1,
      "questionText": "Explain the concept of polymorphism in OOP",
      "category": "OOP",
      "difficulty": "Medium",
      "description": "A detailed description of polymorphism",
      "createdAt": "2024-04-20T10:30:00"
    },
    {
      "id": 2,
      "questionText": "Design a URL shortener system",
      "category": "System Design",
      "difficulty": "Hard",
      "description": "System design interview question",
      "createdAt": "2024-04-20T10:31:00"
    }
  ],
  "code": 200
}
```

---

### 2.2 Get Question by ID

**Endpoint**: `GET /questions/{id}`  
**Access**: Public  
**Description**: Retrieve specific question by ID

**Path Parameters**:
- `id` (Long): Question ID

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Question fetched successfully",
  "data": {
    "id": 1,
    "questionText": "Explain the concept of polymorphism in OOP",
    "category": "OOP",
    "difficulty": "Medium",
    "description": "A detailed description of polymorphism",
    "createdAt": "2024-04-20T10:30:00"
  },
  "code": 200
}
```

**Response (Error - 404)**:
```json
{
  "success": false,
  "message": "Question not found with id: 999",
  "code": 404
}
```

---

### 2.3 Get Questions by Category

**Endpoint**: `GET /questions/category/{category}`  
**Access**: Public  
**Description**: Get all questions in a specific category

**Path Parameters**:
- `category` (String): Category name (e.g., OOP, System Design, DSA)

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Questions fetched successfully",
  "data": [
    {
      "id": 1,
      "questionText": "Explain the concept of polymorphism in OOP",
      "category": "OOP",
      "difficulty": "Medium",
      "description": "...",
      "createdAt": "2024-04-20T10:30:00"
    }
  ],
  "code": 200
}
```

---

### 2.4 Get Questions by Difficulty

**Endpoint**: `GET /questions/difficulty/{difficulty}`  
**Access**: Public  
**Description**: Get questions by difficulty level

**Path Parameters**:
- `difficulty` (String): Easy, Medium, or Hard

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Questions fetched successfully",
  "data": [
    {
      "id": 1,
      "questionText": "What is polymorphism?",
      "category": "OOP",
      "difficulty": "Easy",
      "description": "...",
      "createdAt": "2024-04-20T10:30:00"
    }
  ],
  "code": 200
}
```

---

## 3. Answer Endpoints

### 3.1 Submit Answer

**Endpoint**: `POST /answers/submit`  
**Access**: Protected (Requires JWT)  
**Description**: Submit an answer to a question and get evaluation score

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Request Body**:
```json
{
  "questionId": 1,
  "answerText": "Polymorphism is the ability of objects to take on multiple forms. There are two main types: compile-time (method overloading) and runtime (method overriding). For example, a Shape class can have overridden draw() method in Circle, Rectangle, etc."
}
```

**Request Validations**:
- questionId: Required, must be valid question ID
- answerText: Required, non-empty string

**Response (Success - 201)**:
```json
{
  "success": true,
  "message": "Answer submitted and evaluated successfully",
  "data": {
    "id": 1,
    "questionText": "Explain the concept of polymorphism in OOP",
    "answerText": "Polymorphism is the ability of objects...",
    "score": 7.8,
    "feedback": "Good answer with clear understanding. Try to add more examples.",
    "submittedAt": "2024-04-20T15:45:30"
  },
  "code": 201
}
```

**Response (Error - 404)**:
```json
{
  "success": false,
  "message": "Question not found",
  "code": 404
}
```

**Score Interpretation**:
- 8.5-10.0: Excellent
- 7.0-8.5: Good
- 5.5-7.0: Decent
- 4.0-5.5: Needs improvement
- 0-4.0: Needs significant improvement

---

### 3.2 Get Interview History

**Endpoint**: `GET /answers/history`  
**Access**: Protected (Requires JWT)  
**Description**: Retrieve all answers submitted by the current user

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Query Parameters**: None

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Interview history fetched successfully",
  "data": [
    {
      "answerId": 1,
      "questionId": 1,
      "questionText": "Explain polymorphism",
      "category": "OOP",
      "difficulty": "Medium",
      "answerText": "Polymorphism is...",
      "score": 7.8,
      "feedback": "Good answer with clear understanding.",
      "submittedAt": "2024-04-20T15:45:30"
    },
    {
      "answerId": 2,
      "questionId": 2,
      "questionText": "Design a URL shortener",
      "category": "System Design",
      "difficulty": "Hard",
      "answerText": "I would use a hash function...",
      "score": 6.5,
      "feedback": "Decent answer, but could be improved.",
      "submittedAt": "2024-04-20T16:20:15"
    }
  ],
  "code": 200
}
```

---

### 3.3 Get Specific Answer

**Endpoint**: `GET /answers/{answerId}`  
**Access**: Protected (Requires JWT)  
**Description**: Get details of a specific answer

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameters**:
- `answerId` (Long): Answer ID

**Response (Success - 200)**:
```json
{
  "success": true,
  "message": "Answer fetched successfully",
  "data": {
    "answerId": 1,
    "questionId": 1,
    "questionText": "Explain polymorphism",
    "category": "OOP",
    "difficulty": "Medium",
    "answerText": "Polymorphism is the ability of objects to take on multiple forms...",
    "score": 7.8,
    "feedback": "Good answer with clear understanding. Try to add more examples.",
    "submittedAt": "2024-04-20T15:45:30"
  },
  "code": 200
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Field validation errors",
  "code": 400
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized access",
  "code": 401
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found",
  "code": 404
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "An unexpected error occurred. Please try again later.",
  "code": 500
}
```

---

## Curl Examples

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePassword123"
  }'
```

### Login User
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123"
  }'
```

### Get All Questions
```bash
curl -X GET http://localhost:8080/api/questions \
  -H "Content-Type: application/json"
```

### Get Questions by Category
```bash
curl -X GET http://localhost:8080/api/questions/category/OOP \
  -H "Content-Type: application/json"
```

### Submit Answer (Protected)
```bash
curl -X POST http://localhost:8080/api/answers/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "questionId": 1,
    "answerText": "Your detailed answer here..."
  }'
```

### Get Interview History
```bash
curl -X GET http://localhost:8080/api/answers/history \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Rate Limiting

Current API does not have rate limiting. Consider implementing:
- Per-user rate limiting
- Per-endpoint rate limiting
- Using Spring Cloud Gateway or bucket4j

---

## API Versioning

Current version: v1 (implied)

Future versions can be implemented as:
- `/api/v1/...`
- `/api/v2/...`

---

## Response Envelope

All API responses follow a consistent structure:

```json
{
  "success": boolean,
  "message": string,
  "data": object|array,
  "code": number
}
```

- **success**: Indicates if the request was successful
- **message**: Human-readable message
- **data**: The actual response data
- **code**: HTTP status code

---

**API Version**: 1.0.0  
**Last Updated**: April 2024
