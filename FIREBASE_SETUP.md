# Firebase Setup Instructions

This guide will walk you through setting up Firebase for your ProTrac mobile application.

## Prerequisites

- A Google account
- Your app is ready to connect to Firebase

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** (or select an existing project)
3. Enter your project name (e.g., "ProTrac")
4. Accept the terms and click **Continue**
5. (Optional) Enable Google Analytics for your project
6. Click **Create project**
7. Wait for the project to be created, then click **Continue**

## Step 2: Register Your App with Firebase

### For Web App:

1. In the Firebase Console, click the **Web** icon (</>) to add a web app
2. Enter an app nickname (e.g., "ProTrac Web")
3. Click **Register app**
4. You'll see your Firebase configuration object - **keep this window open**

### For iOS App:

1. In the Firebase Console, click the **iOS** icon to add an iOS app
2. Enter your iOS bundle ID (found in your app.json under `ios.bundleIdentifier`)
3. (Optional) Enter app nickname
4. Click **Register app**
5. Download the `GoogleService-Info.plist` file
6. Follow the setup instructions

### For Android App:

1. In the Firebase Console, click the **Android** icon to add an Android app
2. Enter your Android package name (found in your app.json under `android.package`)
3. (Optional) Enter app nickname
4. Click **Register app**
5. Download the `google-services.json` file
6. Follow the setup instructions

## Step 3: Enable Firestore Database

1. In the Firebase Console, click **Firestore Database** in the left sidebar
2. Click **Create database**
3. Choose a starting mode:
   - **Production mode**: Secure by default (recommended for production)
   - **Test mode**: Open access for testing (recommended for development)
4. Select a Cloud Firestore location (choose the one closest to your users)
5. Click **Enable**

## Step 4: Set Up Security Rules

1. In Firestore Database, go to the **Rules** tab
2. Add the following security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read and write
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // More restrictive rules for production:
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Projects collection
    match /projects/{projectId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // All other collections
    match /{collection}/{document} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **Publish**

## Step 5: Set Up Authentication (Optional but Recommended)

1. In the Firebase Console, click **Authentication** in the left sidebar
2. Click **Get started**
3. Click on **Sign-in method** tab
4. Enable the authentication providers you want to use:
   - **Email/Password**: Most common for business apps
   - **Google**: Easy sign-in with Google accounts
   - **Other providers**: As needed
5. Click **Save**

## Step 6: Get Your Firebase Configuration

1. In the Firebase Console, click the **gear icon** ⚙️ next to Project Overview
2. Click **Project settings**
3. Scroll down to **Your apps** section
4. Click on your web app to see the configuration
5. Copy the configuration object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123..."
};
```

## Step 7: Add Configuration to Your App

1. Create a `.env` file in your project root (if it doesn't exist)
2. Add your Firebase configuration:

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=AIza...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123...
```

3. **IMPORTANT**: Add `.env` to your `.gitignore` file if it's not already there:

```
.env
.env.local
.env.*.local
```

4. Restart your development server

## Step 8: Test the Connection

1. Open your app
2. Check the console logs - you should see:
   - "Firebase initialization complete"
   - "Firebase initialized successfully"
3. Go to the Database Manager screen (Superuser Tools → Database Manager)
4. Switch from "Local" to "Firebase" mode
5. Try syncing data to Firebase
6. Check your Firebase Console → Firestore Database to see the synced data

## Step 9: Set Up Cloud Storage (Optional)

If you plan to store files (images, documents):

1. In the Firebase Console, click **Storage** in the left sidebar
2. Click **Get started**
3. Set up security rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

4. Click **Next** and **Done**

## Step 10: Set Up Indexes (For Better Performance)

As your app grows, you may need to create indexes for complex queries:

1. Go to **Firestore Database** → **Indexes** tab
2. Firebase will automatically suggest indexes when you run queries that need them
3. Click **Create Index** when prompted
4. Wait for the index to build (usually takes a few minutes)

## Troubleshooting

### "Firebase not configured" error

- Make sure all environment variables are set in `.env`
- Restart your development server after adding environment variables
- Check that variable names start with `EXPO_PUBLIC_`

### "Permission denied" errors

- Check your Firestore security rules
- Make sure users are authenticated before accessing data
- For development, you can temporarily use test mode rules

### Connection timeout

- Check your internet connection
- Verify the Firebase project ID is correct
- Make sure your Firebase project is active (not deleted or suspended)

### Data not syncing

- Check the console logs for error messages
- Verify you're in "Firebase" mode in Database Manager
- Check Firestore quotas (free tier has limits)
- Ensure your security rules allow the operation

## Production Checklist

Before deploying to production:

- [ ] Update Firestore security rules to be restrictive
- [ ] Enable authentication and require it for all operations
- [ ] Set up proper user roles and permissions
- [ ] Enable billing alerts in Firebase Console
- [ ] Set up backup and disaster recovery
- [ ] Review and optimize security rules
- [ ] Enable App Check for additional security
- [ ] Monitor usage and set up alerts
- [ ] Test all CRUD operations with production rules
- [ ] Set up proper error logging and monitoring

## Next Steps

1. **Migrate existing data**: Use the Database Manager to sync your local data to Firebase
2. **Set up authentication**: Implement proper user authentication
3. **Implement offline support**: The app already has offline capabilities built-in
4. **Monitor usage**: Keep an eye on your Firebase usage in the console
5. **Optimize queries**: Use indexes and limit query results for better performance

## Cost Considerations

Firebase offers a generous free tier:
- **Firestore**: 50,000 reads/day, 20,000 writes/day, 20,000 deletes/day, 1 GB storage
- **Authentication**: Unlimited (most providers)
- **Storage**: 5 GB storage, 1 GB/day downloads

For most small to medium apps, the free tier is sufficient. Monitor your usage in the Firebase Console.

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Best Practices](https://firebase.google.com/docs/firestore/best-practices)
- [React Native Firebase](https://rnfirebase.io/) (for native modules, if needed)

## Support

If you encounter any issues:
1. Check the Firebase Console logs
2. Review the app console logs
3. Check Firebase status page for outages
4. Consult Firebase documentation
5. Contact your development team

---

**Note**: Keep your Firebase credentials secure. Never commit `.env` files to version control. Use environment variables for all sensitive configuration.
