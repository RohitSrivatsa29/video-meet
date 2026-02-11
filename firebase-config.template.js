// Firebase Configuration Template
// 
// SETUP INSTRUCTIONS:
// 1. Copy this file to 'firebase-config.js' in the same directory
// 2. Replace the placeholder values with your actual Firebase project credentials
// 3. Get your credentials from: Firebase Console > Project Settings > Your apps > Web app
//
// IMPORTANT: Never commit firebase-config.js to version control!
// The actual firebase-config.js file is already in .gitignore

const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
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
