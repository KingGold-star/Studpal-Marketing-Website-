# StudPal Firebase Backend Setup & Deployment Guide

This document summarizes the provisioned Firebase backend for the StudPal marketing website and `/admin` dashboard, plus the remaining Firebase Console / CLI steps required for full production operations.

## 1. Provisioned Firebase Environment

| Setting | Value |
| :--- | :--- |
| Firebase Project ID | `prefab-kit-r8p5g` |
| Firestore Database ID | `ai-studio-studpalofficialm-385431dd-0d92-49af-9ec6-7c67190b2a9c` |
| Storage Bucket | `prefab-kit-r8p5g.firebasestorage.app` |
| Auth Domain | `prefab-kit-r8p5g.firebaseapp.com` |
| Firestore Rules Status | **Deployed live** (`firestore.rules`) |
| Bootstrap Super Admin Email | `botopcollection26@gmail.com` |

## 2. Accessing the Admin Dashboard

1. Open `/admin/login`.
2. Click **Sign in with Google** using the authorized Super Admin account (`botopcollection26@gmail.com`).
3. On first sign-in, your `/admins/{uid}` Super Admin profile is provisioned automatically and secured by `firestore.rules`.
4. To add team members (`content_manager` or `support_manager`), navigate to **Admin → Profile & Team**, enter their Firebase Auth UID and verified email, and assign their role.

## 3. Manual Firebase Console / CLI Steps Remaining

### A. Enable Firebase Storage & Deploy `storage.rules`
1. In the Firebase Console (`prefab-kit-r8p5g`), open **Build → Storage** and click **Get Started** to initialize the default bucket (`prefab-kit-r8p5g.firebasestorage.app`).
2. Deploy Storage security rules:
   ```bash
   firebase deploy --only storage
   ```

### B. Deploy Firestore Composite Indexes
Deploy `/firestore.indexes.json` for high-volume filtered blog, enquiry, and analytics queries:
```bash
firebase deploy --only firestore:indexes
```

### C. Enable Email/Password Sign-In (Optional)
Google Sign-In is enabled out of the box. If you also want administrators to sign in with Email & Password or use password reset links:
1. Open **Firebase Console → Authentication → Sign-in method**.
2. Enable **Email/Password** (keep public registration disabled in app code; create accounts manually in Firebase Console and verify their emails).

### D. Deploy Cloud Functions & Connect Live GA4 Data API Reporting
1. Upgrade the Firebase project to the **Blaze** plan if deploying Cloud Functions v2.
2. In **Google Analytics 4 Admin → Property Access Management**, grant your Cloud Functions service account (`<project-id>@appspot.gserviceaccount.com` or default compute service account) **Viewer** access to GA4 property `G-DNBGFP9EP6`.
3. Store your numeric GA4 Property ID in Firebase Secret Manager:
   ```bash
   firebase functions:secrets:set GA4_PROPERTY_ID
   ```
4. Install and deploy Cloud Functions:
   ```bash
   npm --prefix functions install
   firebase deploy --only functions
   ```

### E. Running Firebase Emulators Locally
1. Install Firebase CLI (`npm i -g firebase-tools`) and ensure Java 17+ is available.
2. Set `VITE_FIREBASE_USE_EMULATORS=true` in your local `.env.local`.
3. Start emulators:
   ```bash
   firebase emulators:start
   ```
   - Auth Emulator: `http://127.0.0.1:9099`
   - Firestore Emulator: `http://127.0.0.1:8080`
   - Storage Emulator: `http://127.0.0.1:9199`
   - Functions Emulator: `http://127.0.0.1:5001`
   - Emulator UI: `http://127.0.0.1:4000`
