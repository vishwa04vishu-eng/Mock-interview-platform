# 🔥 Complete Firebase Setup - Step by Step

## STEP 1: Create Firebase Project

1. Go to: https://console.firebase.google.com
2. Click **"Create a project"**
3. Enter project name: `mock-interview-platform`
4. Click **Continue**
5. Disable Google Analytics (for now)
6. Click **Create Project**
7. Wait 30 seconds for setup to complete

---

## STEP 2: Set Up Firestore Database

1. In Firebase Console, click **Build** (left sidebar)
2. Click **Firestore Database**
3. Click **Create Database**
4. Select: **Start in test mode** (for development)
5. Choose region: **us-east1** (closest to you)
6. Click **Create**
7. Wait for database to be ready

---

## STEP 3: Get Web Configuration (For React Frontend)

1. In Firebase Console, click **Project Settings** ⚙️ (top-left)
2. Go to **General** tab
3. Scroll down to **"Your apps"** section
4. Click **Web** icon (if no web app, click **Add app**)
5. Enter app name: `mock-interview-platform-web`
6. Check **"Also set up Firebase Hosting"** - click **Continue**
7. You'll see this:

```javascript
// Copy THIS section:
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "YOUR-PROJECT.firebaseapp.com",
  projectId: "YOUR-PROJECT-ID",
  storageBucket: "YOUR-PROJECT.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef1234567890"
};
```

**👉 SAVE THIS - you'll need it for React**

---

## STEP 4: Get Service Account Key (For Java Backend)

This is the MOST IMPORTANT credential for the Java backend.

1. In Firebase Console, click **Project Settings** ⚙️
2. Go to **Service Accounts** tab
3. Click **"Generate New Private Key"** button
4. A JSON file will download automatically
5. **SAVE THIS FILE** - it contains sensitive credentials

The file will have a name like:
```
mock-interview-platform-abc123-firebase-adminsdk-xyz.json
```

It contains:
```json
{
  "type": "service_account",
  "project_id": "mock-interview-platform-abc123",
  "private_key_id": "xyz123abc...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xyz@mock-interview-platform-abc123.iam.gserviceaccount.com",
  "client_id": "1234567890",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xyz%40mock-interview-platform-abc123.iam.gserviceaccount.com"
}
```

**👉 SAVE THIS FILE SECURELY - NEVER share it**

---

## STEP 5: Enable Authentication (Optional but Recommended)

1. In Firebase Console, click **Build** (left sidebar)
2. Click **Authentication**
3. Click **Get Started**
4. Click **Email/Password** provider
5. Toggle **Enable** → Click **Save**

Now users can register/login with email and password.

---

## STEP 6: Create Firestore Collections

These will be created automatically when you submit data, OR create manually:

1. In Firebase Console, click **Build** → **Firestore Database**
2. Click **Start collection**
3. Collection ID: `users` → **Next**
4. Auto ID → Click **Auto ID**
5. Add these fields:
   - `email`: string
   - `name`: string
   - `password`: string
   - `createdAt`: timestamp
   - `totalInterviews`: number (0)
   - `bestScore`: number (0)
6. Click **Save**

Repeat for these collections:
- `questions`
- `answers`
- `interviews`

---

## What You'll Have at the End

```
✅ Web Config (Firebase Web SDK credentials)
   - apiKey
   - authDomain
   - projectId
   - storageBucket
   - messagingSenderId
   - appId

✅ Service Account Key (JSON file)
   - project_id
   - private_key
   - client_email
   - etc.

✅ Firestore Database
   - Collections: users, questions, answers, interviews

✅ Authentication
   - Email/Password enabled
```

---

## STEP 7: Provide Credentials to Me

Once you have everything, send me:

**OPTION A: Just send the keys as text**
```
Web Config apiKey: AIzaSy...
Web Config authDomain: mock-interview-platform-xxx.firebaseapp.com
Web Config projectId: mock-interview-platform-xxx
Web Config storageBucket: mock-interview-platform-xxx.appspot.com
Web Config messagingSenderId: 123456789
Web Config appId: 1:123456789:web:abc...

Service Account Key file: (send full JSON content)
```

**OPTION B: Upload files**
1. Copy the Web Config into a file called `firebase-web-config.txt`
2. Copy the Service Account Key JSON as-is
3. Upload both files to the project folder

---

## Estimated Time

- Create Firebase project: 5 minutes
- Get credentials: 3 minutes
- Setup Firestore: 2 minutes
- Total: **10 minutes**

---

## ⚠️ IMPORTANT NOTES

1. **Service Account Key** - KEEP SECRET!
   - Never commit to Git
   - Never share publicly
   - Only backend should have it

2. **Web Config** - PUBLIC (OK to share)
   - Used by React frontend
   - Safe to expose
   - Can be regenerated anytime

3. **Test Mode Firestore Rules**
   - Currently allows anyone to read/write
   - Change to production rules before deploying

---

## Ready? 

Once you complete all steps above and have both credentials, reply with:
- Your Web Config values
- Your Service Account Key file (full JSON)

Then I'll immediately:
✅ Update React frontend
✅ Update Java backend
✅ Build and deploy
✅ Start all services
✅ Test everything

**Let's do this!** 🚀
