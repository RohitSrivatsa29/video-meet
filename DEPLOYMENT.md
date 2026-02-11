# Firebase Hosting Deployment Guide

Complete guide to deploy VideoMeet to Firebase Hosting.

## Prerequisites

- Node.js installed (v14 or later)
- Firebase project created
- Firebase CLI installed
- Project files configured

## Step 1: Install Firebase CLI

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Verify installation
firebase --version
```

## Step 2: Login to Firebase

```bash
# Login to your Firebase account
firebase login

# This will open a browser window
# Select your Google account
# Grant permissions
```

## Step 3: Initialize Firebase Hosting

Navigate to your project directory:

```bash
cd video-meet
```

Initialize Firebase:

```bash
firebase init hosting
```

You'll be prompted with several questions:

### Question 1: Select Firebase project
```
? Please select an option:
> Use an existing project
  Create a new project
  Add Firebase to an existing GCP project
```
Select: **Use an existing project**

### Question 2: Select your project
```
? Select a default Firebase project:
> your-project-name (Your Project)
```
Select your project from the list

### Question 3: Public directory
```
? What do you want to use as your public directory? (public)
```
Enter: `.` (current directory)

### Question 4: Single-page app
```
? Configure as a single-page app (rewrite all urls to /index.html)? (y/N)
```
Enter: `N` (No)

### Question 5: Automatic builds with GitHub
```
? Set up automatic builds and deploys with GitHub? (y/N)
```
Enter: `N` (No, unless you want CI/CD)

### Question 6: Overwrite index.html
```
? File index.html already exists. Overwrite? (y/N)
```
Enter: `N` (No - keep your existing file)

## Step 4: Configure firebase.json

After initialization, you'll have a `firebase.json` file. Update it:

```json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**",
      "README.md"
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=604800"
          }
        ]
      },
      {
        "source": "**/*.@(css|js)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=604800"
          }
        ]
      }
    ],
    "rewrites": []
  }
}
```

## Step 5: Deploy to Firebase Hosting

```bash
# Deploy to Firebase Hosting
firebase deploy --only hosting
```

Wait for deployment to complete. You'll see output like:

```
=== Deploying to 'your-project-name'...

i  deploying hosting
i  hosting[your-project-name]: beginning deploy...
i  hosting[your-project-name]: found 4 files in .
✔  hosting[your-project-name]: file upload complete
i  hosting[your-project-name]: finalizing version...
✔  hosting[your-project-name]: version finalized
i  hosting[your-project-name]: releasing new version...
✔  hosting[your-project-name]: release complete

✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/your-project-name/overview
Hosting URL: https://your-project-name.web.app
```

## Step 6: Verify Deployment

1. Open the provided Hosting URL in your browser
2. Test creating a meeting
3. Test joining a meeting from a different device/browser
4. Verify camera and microphone permissions work

## Custom Domain Setup (Optional)

### Add Custom Domain

1. Go to Firebase Console
2. Navigate to Hosting section
3. Click "Add custom domain"
4. Enter your domain name (e.g., `videomeet.example.com`)
5. Follow the verification steps

### DNS Configuration

Add these records to your DNS provider:

**For root domain (example.com):**
```
Type: A
Name: @
Value: (IP addresses provided by Firebase)
```

**For subdomain (videomeet.example.com):**
```
Type: CNAME
Name: videomeet
Value: your-project-name.web.app
```

### SSL Certificate

Firebase automatically provisions SSL certificates for custom domains. This may take up to 24 hours.

## Deployment Commands Reference

```bash
# Deploy everything
firebase deploy

# Deploy only hosting
firebase deploy --only hosting

# Deploy with a custom message
firebase deploy -m "Version 1.0.0"

# View deployment history
firebase hosting:channel:list

# Rollback to previous version (via console)
# Go to: Hosting > Release History > Rollback
```

## Environment-Specific Deployments

### Development Environment

Create a separate Firebase project for development:

```bash
# Use dev project
firebase use dev-project-name

# Deploy to dev
firebase deploy --only hosting
```

### Production Environment

```bash
# Use production project
firebase use production-project-name

# Deploy to production
firebase deploy --only hosting
```

### Managing Multiple Environments

Create aliases:

```bash
# Add aliases
firebase use --add

# Choose project for 'dev' alias
? Which project do you want to add? dev-project-name
? What alias do you want to use for this project? dev

# Choose project for 'prod' alias
? Which project do you want to add? prod-project-name
? What alias do you want to use for this project? prod

# Switch between environments
firebase use dev
firebase use prod
```

## Preview Channels (Beta Testing)

Deploy to a preview channel for testing:

```bash
# Create a preview channel
firebase hosting:channel:deploy preview-v2

# Share the preview URL with testers
# URL will be: https://your-project-name--preview-v2.web.app

# Delete preview channel when done
firebase hosting:channel:delete preview-v2
```

## Continuous Deployment with GitHub Actions

Create `.github/workflows/firebase-hosting.yml`:

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: your-project-name
```

## Performance Optimization

### Enable Compression

Firebase Hosting automatically compresses files with gzip/brotli.

### Caching Strategy

Update `firebase.json` for optimal caching:

```json
{
  "hosting": {
    "headers": [
      {
        "source": "/index.html",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache, no-store, must-revalidate"
          }
        ]
      },
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

## Monitoring and Analytics

### Setup Google Analytics

1. Go to Firebase Console
2. Navigate to Analytics
3. Click "Enable Google Analytics"
4. Follow setup wizard

### View Hosting Metrics

Firebase Console > Hosting shows:
- Requests per day
- Bandwidth usage
- Response times
- Error rates

## Troubleshooting Deployment

### Error: Permission Denied

```bash
# Re-authenticate
firebase login --reauth
```

### Error: Project Not Found

```bash
# List available projects
firebase projects:list

# Select correct project
firebase use project-name
```

### Error: Deploy Failed

```bash
# Check Firebase CLI version
firebase --version

# Update Firebase CLI
npm install -g firebase-tools@latest
```

### Clear Hosting Cache

If changes aren't showing:

1. Hard refresh browser (Ctrl+Shift+R)
2. Clear browser cache
3. Wait 5-10 minutes for CDN propagation
4. Try incognito/private browsing mode

## Security Best Practices

### Secure Firebase Config

Never commit firebase-config.js with real credentials to public repos.

Instead, use environment variables:

```javascript
// firebase-config.js
const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    // ... other config
};
```

### Content Security Policy

Add CSP headers in `firebase.json`:

```json
{
  "hosting": {
    "headers": [
      {
        "source": "**",
        "headers": [
          {
            "key": "Content-Security-Policy",
            "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' https://*.firebaseio.com wss://*.firebaseio.com"
          }
        ]
      }
    ]
  }
}
```

## Cost Management

### Monitor Usage

1. Firebase Console > Usage and billing
2. Set budget alerts
3. Monitor Hosting bandwidth

### Optimize Costs

1. Enable file compression (automatic)
2. Implement proper caching
3. Optimize asset sizes
4. Use CDN for large files

### Free Tier Limits

- 10 GB storage
- 360 MB/day transfer
- Custom domain (1 free)

## Rollback Procedure

### Via Console

1. Go to Firebase Console
2. Hosting > Release History
3. Find previous version
4. Click "Rollback"

### Via CLI

```bash
# View hosting releases
firebase hosting:releases:list

# Rollback not directly supported via CLI
# Redeploy previous version instead
git checkout <previous-commit>
firebase deploy --only hosting
```

## Post-Deployment Checklist

- [ ] Verify app loads correctly
- [ ] Test meeting creation
- [ ] Test meeting joining
- [ ] Verify WebRTC connections work
- [ ] Check camera/microphone permissions
- [ ] Test on multiple devices
- [ ] Check mobile responsiveness
- [ ] Verify HTTPS is working
- [ ] Test from different networks
- [ ] Monitor Firebase Console for errors

## Useful Commands

```bash
# Open Firebase Console
firebase open hosting

# View deployment info
firebase hosting:sites:list

# Open app in browser
firebase open hosting:site

# Check CLI version
firebase --version

# Get help
firebase help
firebase help deploy
```

## Support Resources

- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)
- [Firebase Status](https://status.firebase.google.com/)
- [Firebase Support](https://firebase.google.com/support)

---

**Deployment Complete! 🚀**

Your VideoMeet app is now live and accessible worldwide via Firebase Hosting.
