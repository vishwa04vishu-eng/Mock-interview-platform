# 🔥 Firebase Setup Guide - Required Before Migration

## Step 1: Create Firebase Project

1. Go to: https://console.firebase.google.com
2. Click **"Create Project"**
3. Enter name: `mock-interview-platform`
4. Click **Continue** → Accept terms → **Create Project**
5. Wait for setup to complete

---

## Step 2: Get Your Credentials

### For React Frontend (Client-side):
1. Go to **Project Settings** (gear icon)
2. Click **Your apps** section
3. Click **Web** icon (if no web app, add one)
4. Copy the `firebaseConfig` object - looks like:
```javascript
{
  apiKey: "AIzaSy...",
  authDomain: "mock-interview-platform.firebaseapp.com",
  projectId: "mock-interview-platform-XXXXX",
  storageBucket: "mock-interview-platform-XXXXX.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
}
```

### For Java Backend (Server-side):
1. Go to **Project Settings** → **Service Accounts** tab
2. Click **Generate New Private Key**
3. Save the JSON file with a secure name: `firebase-service-account-key.json`
4. This file contains sensitive data - DO NOT commit to Git!

---

## Step 3: Enable Firestore Database

1. Go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Choose: **Start in test mode** (for development)
4. Choose region: **closest to you** (e.g., `us-east1`)
5. Click **Create**

---

## Step 4: Enable Authentication (Optional)

1. Go to **Build** → **Authentication**
2. Click **Get Started**
3. Click **Email/Password** provider
4. Toggle **Enable** → Click **Save**

---

## What You'll Get:

✅ Firebase Project ID  
✅ Firebase Web Config  
✅ Service Account Key (JSON file)  
✅ Firestore Database  
✅ Authentication System  

---

## Next Steps:

1. Complete steps above
2. Provide me with:
   - Your **Firebase Project ID** (e.g., `mock-interview-platform-xxxxx`)
   - Your **firebaseConfig** object (from step 2)
   - Upload your **firebase-service-account-key.json** file

---

## 📝 Collection Structure (We'll Create):

```
Firestore Collections:
├── users/{userId}
│   ├── email: string
│   ├── name: string
│   ├── createdAt: timestamp
│   ├── totalInterviews: number
│   ├── bestScore: number
│
├── interviews/{interviewId}
│   ├── userId: string
│   ├── role: string
│   ├── domain: string
│   ├── difficulty: string
│   ├── status: string (active/completed)
│   ├── overallScore: number
│   ├── createdAt: timestamp
│   ├── completedAt: timestamp
│
├── answers/{answerId}
│   ├── userId: string
│   ├── interviewId: string
│   ├── questionId: string
│   ├── answerText: string
│   ├── score: number (0-10)
│   ├── feedback: string
│   ├── mlFeatures: array
│   ├── submittedAt: timestamp
│
└── questions/{questionId}
    ├── questionText: string
    ├── category: string
    ├── difficulty: string
    ├── description: string
    ├── createdAt: timestamp
```

---

**Waiting for your Firebase credentials to proceed with migration!** 🔑
