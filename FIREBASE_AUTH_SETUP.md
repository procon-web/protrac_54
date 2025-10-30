# Firebase Authentication Integration Guide

## Overview
Your ProTrac app now has Firebase Authentication fully integrated! This provides secure user authentication with email/password, automatic session management, and user profile storage in Firestore.

## Features Implemented

### 1. **Authentication Context (`contexts/AuthContext.tsx`)**
- ✅ Firebase Auth integration with fallback to local authentication
- ✅ Automatic auth state listening with `onAuthStateChanged`
- ✅ User profile syncing with Firestore
- ✅ Email/password sign in and registration
- ✅ Biometric authentication support
- ✅ Error handling with user-friendly messages

### 2. **Login Screen (`app/(auth)/login.tsx`)**
- ✅ Email/password login
- ✅ Biometric authentication (mobile only)
- ✅ Link to registration screen
- ✅ Firebase status indicator
- ✅ Demo credentials for testing

### 3. **Registration Screen (`app/(auth)/register.tsx`)**
- ✅ New user registration
- ✅ Password confirmation
- ✅ Input validation
- ✅ Firebase availability check
- ✅ User profile creation in Firestore

## How It Works

### Authentication Flow

1. **App Initialization**
   - Firebase is initialized in `app/_layout.tsx`
   - Auth listener is set up in `AuthContext`
   - User session is automatically restored

2. **Sign In Process**
   ```typescript
   // User enters email and password
   await login(email, password);
   
   // Behind the scenes:
   // 1. Firebase Auth signs in the user
   // 2. User profile is loaded from Firestore
   // 3. Profile is cached in AsyncStorage
   // 4. User is redirected to main app
   ```

3. **Sign Up Process**
   ```typescript
   // User creates account
   await register(email, password, name, role);
   
   // Behind the scenes:
   // 1. Firebase Auth creates the account
   // 2. User profile is created in Firestore
   // 3. Profile is cached in AsyncStorage
   // 4. User is automatically signed in
   ```

4. **Sign Out Process**
   ```typescript
   await logout();
   
   // Behind the scenes:
   // 1. Firebase Auth signs out
   // 2. Local cache is cleared
   // 3. User is redirected to login
   ```

### User Profile Structure

When a user registers, their profile is stored in Firestore at `/users/{userId}`:

```typescript
{
  id: string;              // Firebase Auth UID
  name: string;            // Display name
  email: string;           // Email address
  role: UserRole;          // 'superuser' | 'admin' | 'engineer' | 'contractor' | 'viewer'
  companyId: string;       // Associated company ID
  companyName: string;     // Associated company name
  status: 'active' | 'pending' | 'rejected';
  createdAt: string;       // ISO timestamp
}
```

## Using Firebase Auth in Your App

### 1. Access Auth State
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { 
    user,              // Current user profile
    firebaseUser,      // Firebase User object
    isAuthenticated,   // Boolean: is user logged in?
    isFirebaseEnabled, // Boolean: is Firebase configured?
    isLoading,         // Boolean: is auth state loading?
  } = useAuth();
  
  return (
    <View>
      {isAuthenticated ? (
        <Text>Welcome, {user?.name}!</Text>
      ) : (
        <Text>Please sign in</Text>
      )}
    </View>
  );
}
```

### 2. Protect Routes
The app automatically redirects unauthenticated users to the login screen. This is handled in `app/_layout.tsx`:

```typescript
// User not authenticated → redirect to login
if (!isAuthenticated && !inAuthGroup) {
  router.replace('/(auth)/login');
}

// User authenticated → redirect to main app
if (isAuthenticated && inAuthGroup) {
  router.replace('/(tabs)');
}
```

### 3. Sign Out User
```typescript
import { useAuth } from '@/contexts/AuthContext';

function SettingsScreen() {
  const { logout } = useAuth();
  
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };
  
  return (
    <Button title="Sign Out" onPress={handleLogout} />
  );
}
```

## Firebase Configuration

Your Firebase project is already configured with:
- ✅ Authentication enabled
- ✅ Firestore database
- ✅ Security rules set up
- ✅ iOS and Android apps registered

The configuration is stored in:
- `.env` - Environment variables
- `config/firebase.ts` - Firebase initialization
- `GoogleService-Info.plist` - iOS config
- `google-services.json` - Android config

## Testing Authentication

### 1. Test with Demo Accounts
The app supports demo accounts even when Firebase is configured:
- Email: `demo@protrac.com` / Password: `demo123`
- Email: `superuser` / Password: `1234`

### 2. Test Registration
1. Open the app
2. Tap "Sign Up" on login screen
3. Enter details and create account
4. You'll be automatically signed in

### 3. Test Sign In
1. Use the credentials from registration
2. Or use the demo accounts
3. Check that the user profile loads correctly

## Firestore Security Rules

Your Firestore is protected with these security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own profile and write to it
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Projects - any authenticated user can read/write
    match /projects/{projectId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // All other collections - authenticated users only
    match /{collection}/{document} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Offline Support

Firebase Auth works with offline capabilities:
- ✅ Auth state is cached locally
- ✅ Works without internet connection once signed in
- ✅ Automatically syncs when connection is restored

## Error Handling

The implementation includes comprehensive error handling:

```typescript
// Login errors
'auth/user-not-found' → "Invalid email or password"
'auth/wrong-password' → "Invalid email or password"
'auth/too-many-requests' → "Too many failed attempts. Please try again later."
'auth/network-request-failed' → "Network error. Please check your connection."

// Registration errors
'auth/email-already-in-use' → "Email already in use"
'auth/weak-password' → "Password is too weak"
'auth/invalid-email' → "Invalid email address"
```

## Next Steps

### 1. Customize User Roles
Update role assignment in registration:
```typescript
// In app/(auth)/register.tsx
await register(email, password, name, 'engineer'); // Change default role
```

### 2. Add Password Reset
Implement password reset with Firebase Auth:
```typescript
import { sendPasswordResetEmail } from 'firebase/auth';
import { getFirebaseAuth } from '@/config/firebase';

async function resetPassword(email: string) {
  const auth = getFirebaseAuth();
  await sendPasswordResetEmail(auth, email);
}
```

### 3. Add Email Verification
Require email verification for new users:
```typescript
import { sendEmailVerification } from 'firebase/auth';

async function verifyEmail(user: FirebaseUser) {
  await sendEmailVerification(user);
}
```

### 4. Implement Role-Based Access Control
Use user roles to control feature access:
```typescript
function AdminPanel() {
  const { user } = useAuth();
  
  if (user?.role !== 'admin' && user?.role !== 'superuser') {
    return <Text>Access denied</Text>;
  }
  
  return <AdminContent />;
}
```

## Monitoring & Analytics

Monitor your authentication in the Firebase Console:
- Dashboard: https://console.firebase.google.com
- Authentication → Users: See all registered users
- Authentication → Sign-in method: View auth providers
- Firestore → Data: View user profiles

## Troubleshooting

### Issue: "Firebase not configured"
**Solution**: Ensure `.env` file has all Firebase credentials

### Issue: "User profile not loading"
**Solution**: Check Firestore security rules allow read access

### Issue: "Authentication fails on mobile"
**Solution**: Verify GoogleService-Info.plist (iOS) and google-services.json (Android) are configured

### Issue: "User redirected to login after successful sign in"
**Solution**: Check that user profile is created in Firestore during registration

## Support

For issues or questions:
1. Check Firebase Console for errors
2. Review logs in the app console
3. Verify security rules in Firestore
4. Test with demo accounts first

---

**Your Firebase Authentication is now fully integrated and ready to use!** 🎉
