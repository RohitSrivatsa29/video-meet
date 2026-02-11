# 🔥 Complete Firebase Setup Guide for VideoMeet

This guide will walk you through setting up Firebase for your VideoMeet application from scratch. Follow each step carefully.

---

## 📋 Table of Contents

1. [Create Firebase Project](#step-1-create-firebase-project)
2. [Enable Firestore Database](#step-2-enable-firestore-database)
3. [Configure Firestore Security Rules](#step-3-configure-firestore-security-rules)
4. [Register Web App](#step-4-register-web-app)
5. [Get Firebase Configuration](#step-5-get-firebase-configuration)
6. [Connect to Your Application](#step-6-connect-to-your-application)
7. [Test the Connection](#step-7-test-the-connection)
8. [Optional: Setup Firebase Hosting](#step-8-optional-setup-firebase-hosting)

---

## Step 1: Create Firebase Project

### 1.1 Go to Firebase Console

Open your browser and navigate to:
```
https://console.firebase.google.com/
```

### 1.2 Sign In

- Click **"Sign in"** in the top right
- Sign in with your Google account
- If you don't have a Google account, create one first

### 1.3 Create New Project

1. Click the **"Add project"** or **"Create a project"** button
2. You'll see a large card that says "Add project"

### 1.4 Enter Project Details

**Screen 1/3 - Project Name:**
```
Project name: VideoMeet
```
- Type: `VideoMeet` (or any name you prefer)
- Note: Firebase will auto-generate a unique Project ID like `videomeet-abc123`
- Click **"Continue"**

**Screen 2/3 - Google Analytics:**
```
Enable Google Analytics for this project?
```
- **Toggle OFF** (you don't need this for now)
- Or keep it ON if you want analytics
- Click **"Continue"** or **"Create project"**

**Screen 3/3 - Creating Project:**
- Wait 30-60 seconds while Firebase creates your project
- You'll see a progress indicator

### 1.5 Project Created!

- Click **"Continue"** when you see "Your new project is ready"
- You'll be taken to the Project Overview page

**✅ Checkpoint:** You should now see your Firebase project dashboard

---

## Step 2: Enable Firestore Database

### 2.1 Navigate to Firestore

1. In the left sidebar, find **"Build"** section
2. Click on **"Firestore Database"**
3. You'll see a page that says "Cloud Firestore"

### 2.2 Create Database

1. Click the **"Create database"** button (big blue button)
2. A modal will appear

### 2.3 Set Security Rules (First Screen)

**Choose starting mode:**

```
○ Production mode
   Start with security rules that deny all reads and writes

● Test mode
   Start with security rules that allow all reads and writes
   (We'll secure this later)
```

- Select **"Start in test mode"** ✅
- Click **"Next"**

**⚠️ Important:** Test mode is for development only. We'll update security rules later.

### 2.4 Choose Location (Second Screen)

**Cloud Firestore location:**

Select the region closest to your users:

**United States:**
- `us-central1 (Iowa)` ⭐ Recommended for US
- `us-east1 (South Carolina)`
- `us-west1 (Oregon)`

**Europe:**
- `europe-west1 (Belgium)` ⭐ Recommended for EU
- `europe-west2 (London)`

**Asia:**
- `asia-south1 (Mumbai)` ⭐ Recommended for India
- `asia-southeast1 (Singapore)`
- `asia-northeast1 (Tokyo)`

**⚠️ Important:** You cannot change this location later!

Click **"Enable"**

### 2.5 Wait for Creation

- Database creation takes 1-2 minutes
- You'll see a loading screen

### 2.6 Database Created!

You should now see:
- An empty Firestore database
- Tabs: Data, Rules, Indexes, Usage, Settings

**✅ Checkpoint:** Firestore is now enabled for your project

---

## Step 3: Configure Firestore Security Rules

### 3.1 Go to Rules Tab

1. In Firestore Database page
2. Click the **"Rules"** tab (second tab)
3. You'll see the default test mode rules

### 3.2 Update Security Rules

**Current rules (test mode):**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 3, 15);
    }
  }
}
```

**Replace with these rules:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Meeting rooms collection
    match /meetings/{meetingId} {
      // Anyone can read meeting data
      allow read: if true;
      
      // Anyone can create a meeting
      allow create: if true;
      
      // Anyone can update meeting (for participants)
      allow update: if true;
      
      // Anyone can delete (for cleanup)
      allow delete: if true;
      
      // Signaling subcollection for WebRTC
      match /signaling/{signalId} {
        allow read, write: if true;
      }
    }
  }
}
```

### 3.3 Publish Rules

1. Click the **"Publish"** button
2. Wait for confirmation message: "Rules have been published"

**⚠️ Security Note:** 

These rules allow anyone to access the database. This is fine for:
- ✅ Development and testing
- ✅ Personal use
- ✅ Small trusted groups

For production with public access, you should:
- Add Firebase Authentication
- Restrict access by user ID
- Add rate limiting
- See the README for production security rules

**✅ Checkpoint:** Firestore security rules are configured

---

## Step 4: Register Web App

### 4.1 Go to Project Settings

1. Click the **gear icon ⚙️** next to "Project Overview" (top left)
2. Click **"Project settings"**
3. You'll see the General tab

### 4.2 Scroll to "Your apps"

- Scroll down to the section that says **"Your apps"**
- You'll see options for different platforms:
  - iOS app
  - Android app
  - **Web app** 🌐 ← We need this one
  - Unity app

### 4.3 Add Web App

1. Click the **Web icon** `</>`
2. A modal appears: "Add Firebase to your web app"

### 4.4 Register App

**App nickname:**
```
VideoMeet Web
```
- Type: `VideoMeet Web` (or any name)

**Firebase Hosting:**
```
☐ Also set up Firebase Hosting for this app
```
- ❌ Leave this **unchecked** for now
- We'll set this up later if needed

Click **"Register app"**

### 4.5 Wait for Registration

- Takes 5-10 seconds
- Don't close the modal

**✅ Checkpoint:** Web app is registered

---

## Step 5: Get Firebase Configuration

### 5.1 Copy Configuration Code

After registration, you'll see:

**"Add Firebase SDK"**

You'll see code that looks like this:

```html
<!-- The core Firebase JS SDK is always required and must be listed first -->
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>

<!-- TODO: Add SDKs for Firebase products that you want to use -->
<script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js"></script>

<script>
  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyC1234567890abcdefghijk",
    authDomain: "videomeet-abc123.firebaseapp.com",
    projectId: "videomeet-abc123",
    storageBucket: "videomeet-abc123.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abc123def456"
  };

  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
</script>
```

### 5.2 What to Copy

**You need to copy ONLY the `firebaseConfig` object:**

```javascript
{
  apiKey: "AIzaSyC1234567890abcdefghijk",
  authDomain: "videomeet-abc123.firebaseapp.com",
  projectId: "videomeet-abc123",
  storageBucket: "videomeet-abc123.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456"
}
```

### 5.3 Important Fields Explained

| Field | Example | Description |
|-------|---------|-------------|
| `apiKey` | `AIzaSyC1234...` | Public API key (safe to expose) |
| `authDomain` | `videomeet-abc123.firebaseapp.com` | Authentication domain |
| `projectId` | `videomeet-abc123` | Unique project identifier |
| `storageBucket` | `videomeet-abc123.appspot.com` | Storage bucket URL |
| `messagingSenderId` | `123456789012` | Cloud messaging ID |
| `appId` | `1:123456...` | Unique app identifier |

**⚠️ Note:** These values are unique to YOUR project. Don't use the examples above!

### 5.4 Where to Find Config Later

If you close the modal and need to find the config again:

1. Go to **Project Settings** (gear icon ⚙️)
2. Scroll to **"Your apps"**
3. Find your web app
4. Click **"Config"** radio button
5. Copy the `firebaseConfig` object

**✅ Checkpoint:** You have copied your Firebase configuration

---

## Step 6: Connect to Your Application

### 6.1 Open Your Project Files

Navigate to your VideoMeet project folder:
```
video-meet/
├── index.html
├── style.css
├── app.js
└── firebase-config.js  ← This file
```

### 6.2 Edit firebase-config.js

Open `firebase-config.js` in your code editor (VS Code, Sublime Text, Notepad++, etc.)

**Current content:**
```javascript
// Firebase Configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 6.3 Replace with Your Configuration

**Replace the entire `firebaseConfig` object** with the one you copied from Firebase Console:

```javascript
// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyC1234567890abcdefghijk",
    authDomain: "videomeet-abc123.firebaseapp.com",
    projectId: "videomeet-abc123",
    storageBucket: "videomeet-abc123.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abc123def456"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore
const db = firebase.firestore();

// Enable offline persistence (optional but recommended)
db.enablePersistence()
    .catch((err) => {
        if (err.code === 'failed-precondition') {
            console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
        } else if (err.code === 'unimplemented') {
            console.warn('The current browser does not support persistence.');
        }
    });

console.log('Firebase initialized successfully');
```

### 6.4 Save the File

- Press `Ctrl + S` (Windows/Linux) or `Cmd + S` (Mac)
- Ensure the file is saved

### 6.5 Verify Configuration

**Double-check:**
- ✅ All six fields are filled (apiKey, authDomain, projectId, etc.)
- ✅ Values match your Firebase Console
- ✅ No placeholder text like "YOUR_API_KEY" remains
- ✅ Proper quotes around string values
- ✅ Commas between fields
- ✅ File is saved

**✅ Checkpoint:** Firebase configuration is connected to your app

---

## Step 7: Test the Connection

### 7.1 Start a Local Server

You need a local web server (can't just open index.html directly).

**Option A - Python (Easiest):**

```bash
# Navigate to project folder
cd path/to/video-meet

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Option B - Node.js:**

```bash
# Install http-server globally (one time)
npm install -g http-server

# Run server
http-server -p 8000
```

**Option C - VS Code Live Server:**

1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

### 7.2 Open in Browser

1. Open your web browser (Chrome recommended)
2. Navigate to: `http://localhost:8000`
3. You should see the VideoMeet welcome screen

### 7.3 Open Browser Console

**In Chrome:**
- Press `F12` or `Ctrl + Shift + I` (Windows/Linux)
- Press `Cmd + Option + I` (Mac)

**In Firefox:**
- Press `F12` or `Ctrl + Shift + K`

**In Safari:**
- Enable Developer menu: Safari → Preferences → Advanced → Show Develop menu
- Press `Cmd + Option + C`

### 7.4 Check for Success

In the Console tab, you should see:

```
Firebase initialized successfully
```

**If you see errors:**

❌ **"Firebase: No Firebase App..."**
- Check that firebase-config.js is properly linked
- Verify the config values

❌ **"ApiKey is not valid"**
- Double-check your API key from Firebase Console
- Ensure no extra spaces or quotes

❌ **"CORS error"** or **"Network error"**
- Make sure you're using a local server (not file://)
- Check your internet connection
- Verify Firestore is enabled in Firebase Console

### 7.5 Test Creating a Meeting

1. Click **"Create Meeting"** button
2. Allow camera/microphone when prompted
3. You should see:
   - Meeting code appears (e.g., ABC12345)
   - Your video shows up
   - "Meeting created successfully!" toast notification

### 7.6 Verify in Firestore

1. Go back to Firebase Console
2. Navigate to **Firestore Database**
3. Click **"Data"** tab
4. You should see:
   - ✅ Collection: `meetings`
   - ✅ Document: Your meeting code (e.g., ABC12345)
   - ✅ Fields: code, createdAt, hostId, participants

**✅ Checkpoint:** Connection is working! Meeting data is being saved to Firestore.

### 7.7 Test Joining a Meeting

1. Open a **second browser** or **incognito window**
2. Navigate to `http://localhost:8000`
3. Enter the meeting code from step 7.5
4. Click "Join Meeting"
5. Allow camera/microphone
6. You should see:
   - Both video feeds (yours and the other participant)
   - Participant count shows "2"

**🎉 SUCCESS!** Your VideoMeet app is fully connected to Firebase!

---

## Step 8: Optional - Setup Firebase Hosting

Want to deploy your app to the internet? Follow these steps.

### 8.1 Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 8.2 Login to Firebase

```bash
firebase login
```

### 8.3 Initialize Hosting

```bash
cd path/to/video-meet
firebase init hosting
```

**Follow the prompts:**

1. "Select Firebase project": Choose your VideoMeet project
2. "Public directory": Enter `.` (current directory)
3. "Configure as single-page app": `N` (No)
4. "Set up automatic builds": `N` (No)

### 8.4 Deploy

```bash
firebase deploy --only hosting
```

### 8.5 Your App is Live!

You'll see a URL like:
```
https://videomeet-abc123.web.app
```

Share this URL with anyone to use your VideoMeet app!

---

## 🔒 Production Security Checklist

Before making your app public, implement these security measures:

### Update Firestore Rules

Replace the test rules with production rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /meetings/{meetingId} {
      // Allow anyone to read meetings
      allow read: if true;
      
      // Allow anyone to create meetings
      allow create: if request.resource.data.code is string &&
                      request.resource.data.code.size() == 8;
      
      // Only allow updating participants array
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
                      .hasOnly(['participants']);
      
      // Only allow deletion if meeting is older than 24 hours
      allow delete: if request.time > resource.data.createdAt + duration.value(24, 'h');
      
      match /signaling/{signalId} {
        // Signaling data expires after 1 hour
        allow read, write: if request.time < resource.data.timestamp + duration.value(1, 'h');
      }
    }
  }
}
```

### Enable Auto-Cleanup

Create a Cloud Function to delete old meetings:

```javascript
// functions/index.js
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.cleanupOldMeetings = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async (context) => {
    const db = admin.firestore();
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const oldMeetings = await db.collection('meetings')
      .where('createdAt', '<', oneDayAgo)
      .get();
    
    const batch = db.batch();
    oldMeetings.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    
    console.log(`Deleted ${oldMeetings.size} old meetings`);
  });
```

### Add Rate Limiting

Prevent abuse by limiting meeting creation:

```javascript
// In firebase-config.js, add:
const rateLimiter = {
  attempts: {},
  canCreate: function(ip) {
    const now = Date.now();
    if (!this.attempts[ip]) {
      this.attempts[ip] = { count: 1, firstAttempt: now };
      return true;
    }
    
    // Reset after 1 hour
    if (now - this.attempts[ip].firstAttempt > 3600000) {
      this.attempts[ip] = { count: 1, firstAttempt: now };
      return true;
    }
    
    // Max 5 meetings per hour
    if (this.attempts[ip].count >= 5) {
      return false;
    }
    
    this.attempts[ip].count++;
    return true;
  }
};
```

---

## 🆘 Troubleshooting Common Issues

### Issue: "Firebase is not defined"

**Cause:** Firebase SDK not loaded properly

**Solution:**
1. Check that `firebase-app-compat.js` is loaded in `index.html`
2. Verify the script src URL is correct
3. Check browser console for 404 errors

### Issue: "db.collection is not a function"

**Cause:** Firestore not initialized

**Solution:**
1. Ensure `firebase-firestore-compat.js` is loaded
2. Verify `firebase.firestore()` is called after `firebase.initializeApp()`
3. Check console for initialization errors

### Issue: "Permission denied" in Firestore

**Cause:** Security rules too restrictive

**Solution:**
1. Go to Firestore → Rules tab
2. Verify rules allow the operation
3. Click "Publish" after changes
4. Wait 30 seconds for rules to propagate

### Issue: Meeting code "not found" error

**Cause:** Meeting not created in Firestore

**Solution:**
1. Check browser console for errors
2. Verify Firestore rules allow `create` operation
3. Check Firebase Console → Firestore → Data
4. Look for the meeting document

### Issue: Video not connecting between users

**Cause:** WebRTC signaling not working

**Solution:**
1. Check that both users are in the same meeting code
2. Verify Firestore rules allow signaling subcollection
3. Check browser console in both tabs
4. Ensure both users allowed camera/microphone
5. Try refreshing both browsers

### Issue: "Quota exceeded" error

**Cause:** Too many Firestore operations

**Solution:**
1. Check Firebase Console → Usage tab
2. You're likely on the free tier limit
3. Wait for daily reset or upgrade plan
4. Implement rate limiting (see security section)

---

## 📊 Monitoring Your App

### Firestore Usage Dashboard

1. Firebase Console → Firestore Database
2. Click **"Usage"** tab
3. Monitor:
   - Document reads/writes
   - Storage size
   - Network bandwidth

### Set Up Budget Alerts

1. Firebase Console → Spark/Blaze plan
2. Set budget limits
3. Configure email alerts

---

## 🎓 Additional Resources

### Official Documentation
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Guide](https://firebase.google.com/docs/firestore)
- [WebRTC Documentation](https://webrtc.org/)

### VideoMeet Documentation
- `README.md` - Complete project documentation
- `DEPLOYMENT.md` - Hosting deployment guide
- Project repository for updates

---

## ✅ Setup Complete!

You've successfully:
- ✅ Created a Firebase project
- ✅ Enabled Firestore Database
- ✅ Configured security rules
- ✅ Registered a web app
- ✅ Connected Firebase to VideoMeet
- ✅ Tested the connection
- ✅ Verified data is saving to Firestore

**Your VideoMeet app is now fully functional with Firebase backend!**

---

## 🎉 Next Steps

1. **Customize the App**
   - Change colors in `style.css`
   - Modify branding in `index.html`
   - Add new features in `app.js`

2. **Share with Friends**
   - Deploy to Firebase Hosting
   - Share the meeting codes
   - Get feedback

3. **Enhance Security**
   - Implement Firebase Authentication
   - Update security rules for production
   - Add rate limiting

4. **Add Features**
   - Screen sharing
   - Chat functionality
   - Recording capabilities
   - Virtual backgrounds

---

**Need Help?** Check the troubleshooting section or review the Firebase Console documentation.

**Happy video chatting! 🎥**
