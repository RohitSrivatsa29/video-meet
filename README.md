# VideoMeet - Online Video Meeting Platform

A modern, browser-based video conferencing platform built with WebRTC and Firebase. No downloads required.

## Features

- **Create Meetings**: Generate unique 8-character meeting codes instantly
- **Join Meetings**: Enter a code to join existing meetings
- **Real-time Video/Audio**: WebRTC-powered high-quality communication
- **Meeting Controls**: Toggle microphone, camera, and leave meeting
- **Modern UI**: Professional dark theme with smooth animations
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Multiple Participants**: Support for 2-4+ simultaneous users

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Video/Audio**: WebRTC API
- **Database**: Firebase Firestore
- **Hosting**: Firebase Hosting (optional)
- **Fonts**: Google Fonts (Outfit, JetBrains Mono)

## Project Structure

```
video-meet/
├── index.html                    # Main HTML structure
├── login.html                    # Login page
├── style.css                     # Main app styling and animations
├── login.css                     # Login page styling
├── app.js                        # Application logic and WebRTC
├── login.js                      # Login page logic
├── firebase-config.js            # Firebase initialization (not in Git)
├── firebase-config.template.js   # Template for Firebase config
├── .env.example                  # Environment variables example
├── .gitignore                    # Git ignore rules
└── README.md                     # This file
```

## Setup Instructions

### 1. Prerequisites

- Modern web browser (Chrome, Firefox, Edge, Safari)
- Firebase account (free tier works)
- Basic understanding of web development

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable **Firestore Database**:
   - Go to Firestore Database in the console
   - Click "Create database"
   - Start in **test mode** (for development)
   - Choose a location close to your users

4. Register a Web App:
   - Go to Project Settings
   - Under "Your apps", click the web icon (</>)
   - Register your app
   - Copy the configuration object

5. Configure Security Rules:
   - Go to Firestore Database > Rules
   - Use the following rules for development:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /meetings/{meetingId} {
      allow read, write: if true;
      
      match /signaling/{signalId} {
        allow read, write: if true;
      }
    }
  }
}
```

**Note**: These rules are for development only. For production, implement proper authentication and authorization.

### 3. Configure the Application

**IMPORTANT**: Never commit your actual Firebase credentials to version control!

1. Copy the template file:
   ```bash
   cp firebase-config.template.js firebase-config.js
   ```

2. Open `firebase-config.js` and replace the placeholder values with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
    measurementId: "YOUR_MEASUREMENT_ID"
};
```

3. The `firebase-config.js` file is already in `.gitignore` and will not be committed to Git.

**Note**: Get your Firebase credentials from: Firebase Console > Project Settings > Your apps > Web app

### 4. Run Locally

#### Option A: Using Python

```bash
# Navigate to project directory
cd video-meet

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### Option B: Using Node.js

```bash
# Install http-server globally
npm install -g http-server

# Run server
http-server -p 8000
```

#### Option C: Using VS Code

- Install "Live Server" extension
- Right-click `index.html`
- Select "Open with Live Server"

5. Open browser and navigate to `http://localhost:8000`

### 5. Deploy to Firebase Hosting (Optional)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init hosting

# Select your Firebase project
# Set public directory to: . (current directory)
# Configure as single-page app: No
# Set up automatic builds: No

# Deploy
firebase deploy
```

Your app will be live at: `https://YOUR_PROJECT_ID.firebaseapp.com`

## Usage Guide

### Creating a Meeting

1. Open the application
2. Click **"Create Meeting"** button
3. Allow camera and microphone access when prompted
4. Your meeting code will be displayed at the top
5. Share the code with participants
6. Click the copy button to copy the code to clipboard

### Joining a Meeting

1. Open the application
2. Enter the 8-character meeting code
3. Click **"Join"** button
4. Allow camera and microphone access when prompted
5. You'll connect to the meeting room

### Meeting Controls

- **Microphone Toggle**: Click to mute/unmute your microphone
  - Green indicator = Microphone on
  - Red indicator = Microphone muted

- **Camera Toggle**: Click to turn camera on/off
  - Video shows when camera is on
  - Black screen when camera is off

- **Leave Meeting**: Click to exit the meeting
  - Confirmation dialog will appear
  - All connections will be closed

## How It Works

### WebRTC Signaling

1. **Meeting Creation**:
   - Host creates meeting → generates unique code
   - Meeting document created in Firestore
   - Host starts listening for participants

2. **Participant Joining**:
   - Participant enters code → validates in Firestore
   - Adds self to participants array
   - Host detects new participant

3. **Connection Establishment**:
   - Host creates RTCPeerConnection
   - Host creates and sends SDP offer via Firestore
   - Participant receives offer, creates answer
   - Both exchange ICE candidates
   - Direct P2P connection established

4. **Media Streaming**:
   - Once connected, video/audio streams directly between peers
   - Firestore only used for signaling (not media transfer)

### Data Flow

```
Host Device <------ P2P WebRTC ------> Participant Device
     ↓                                        ↓
     └─────> Firebase Firestore <─────────────┘
             (Signaling only)
```

## Browser Compatibility

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Opera 67+

**Note**: WebRTC requires HTTPS in production (except for localhost).

## Troubleshooting

### Camera/Microphone Access Denied

- Check browser permissions for camera/microphone
- Ensure HTTPS is used (required for WebRTC except localhost)
- Some browsers block media access on HTTP sites

### Meeting Code Not Found

- Verify the code is exactly 8 characters
- Code is case-sensitive (auto-converted to uppercase)
- Check if meeting was created successfully
- Verify Firebase Firestore is configured correctly

### Cannot Connect to Peer

- Check browser console for errors
- Verify Firebase configuration is correct
- Ensure Firestore security rules allow read/write
- Check network/firewall settings
- STUN/TURN servers might be blocked

### Video Not Showing

- Verify camera permissions are granted
- Check if camera is being used by another application
- Try refreshing the page
- Check browser console for errors

## Security Considerations

### Current Implementation (Development)

- Open Firestore rules (anyone can read/write)
- No user authentication
- No meeting passwords
- Meetings persist until host leaves

### Production Recommendations

1. **Implement Authentication**:
   - Add Firebase Authentication
   - Require users to sign in
   - Track user identities

2. **Secure Firestore Rules**:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /meetings/{meetingId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        resource.data.hostId == request.auth.uid;
      
      match /signaling/{signalId} {
        allow read, write: if request.auth != null;
      }
    }
  }
}
```

3. **Add Meeting Expiration**:
   - Implement Cloud Functions to delete old meetings
   - Auto-cleanup after 24 hours

4. **Rate Limiting**:
   - Limit meeting creation per user/IP
   - Prevent spam/abuse

5. **Meeting Passwords** (Optional):
   - Add password field to meetings
   - Validate before joining

## Future Enhancements

### Planned Features

- [ ] Screen sharing capability
- [ ] In-meeting text chat
- [ ] Meeting recording
- [ ] Virtual backgrounds
- [ ] Meeting participant list with controls
- [ ] Host controls (mute participants, remove users)
- [ ] Waiting room functionality
- [ ] Scheduled meetings
- [ ] Meeting history
- [ ] Analytics dashboard

### Technical Improvements

- [ ] Adaptive bitrate for video quality
- [ ] TURN server support for NAT traversal
- [ ] Better mobile optimization
- [ ] PWA (Progressive Web App) support
- [ ] End-to-end encryption
- [ ] Reconnection handling
- [ ] Bandwidth monitoring
- [ ] Network quality indicators

## Performance Optimization

### Current Optimizations

- CSS-only animations (no JavaScript)
- Lazy loading of Firebase SDK
- Firestore offline persistence
- Efficient DOM manipulation
- Debounced event handlers

### Recommended for Scale

1. **Use TURN Servers**: For users behind restrictive firewalls
2. **Implement SFU/MCU**: For larger meetings (5+ participants)
3. **CDN for Assets**: Serve static files from CDN
4. **Code Splitting**: Lazy load features
5. **Compress Assets**: Minify CSS/JS, optimize images

## Cost Considerations

### Firebase Free Tier (Spark Plan)

- **Firestore**: 50K reads, 20K writes per day
- **Hosting**: 10GB storage, 360MB/day transfer
- **Bandwidth**: Usually sufficient for signaling

### Estimated Usage (100 meetings/day)

- **Firestore Reads**: ~500 per meeting = 50K/day ✅
- **Firestore Writes**: ~50 per meeting = 5K/day ✅
- **Bandwidth**: Signaling only (minimal) ✅

**Note**: Video/audio data does NOT go through Firebase (P2P connection).

### When to Upgrade

- More than 100 meetings per day
- Need longer meeting history
- Want 99.95% SLA uptime
- Require dedicated support

## License

This project is open source and available for educational and personal use.

## Contributing

Contributions are welcome! Areas for improvement:

- Bug fixes
- UI/UX enhancements
- Performance optimizations
- Documentation improvements
- New features

## Support

For issues or questions:

1. Check the troubleshooting section
2. Review Firebase console for errors
3. Check browser console for JavaScript errors
4. Verify Firestore security rules

## Acknowledgments

- WebRTC API for real-time communication
- Firebase for backend infrastructure
- Google Fonts for typography
- STUN servers provided by Google

---

**Built with ❤️ using WebRTC and Firebase**
