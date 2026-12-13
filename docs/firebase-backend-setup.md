# StudPal Firebase Backend Setup & Deployment Guide

This document summarizes the provisioned Firebase backend for the StudPal marketing website and `/adminoffice` dashboard, plus the remaining Firebase Console / CLI steps required for full production operations.

## 1. Provisioned Firebase Environment

| Setting | Value |
| :--- | :--- |
| Firebase Project ID | `gen-lang-client-0872216871` |
| Firestore Database ID | `ai-studio-studpalmarketing-306f8339-ccff-46c2-8f24-6009449f6570` |
| Storage Bucket (Deferred) | `gen-lang-client-0872216871.firebasestorage.app` |
| Auth Domain | `gen-lang-client-0872216871.firebaseapp.com` |
| Firestore Rules Status | **Deployed live** (`firestore.rules`) |
| Bootstrap Super Admin Email | `studpalappofficial@gmail.com` |

## 2. Accessing the Admin Dashboard

1. Open `/adminoffice/login` (`/admin` also redirects automatically).
2. Click **Sign in with Google** (or use Email/Password) with the authorized Super Admin account (`studpalappofficial@gmail.com`).
3. On first sign-in, your `/admins/{uid}` Super Admin profile is provisioned automatically and secured by `firestore.rules`.
4. To add team members (`content_manager` or `support_manager`), navigate to **Admin → Team & Roles**, enter their Firebase Auth UID and verified email, and assign their role.

## 3. Manual Firebase Console / CLI Steps Remaining

### A. Firebase Storage (Currently Deferred on Spark Plan)
Firebase Storage uploads are intentionally deferred until upgraded / enabled in Firebase Console (`gen-lang-client-0872216871`); `/adminoffice/media` safely supports verified external HTTPS or local asset URLs in Firestore `/media` without requiring Cloud Storage billing. When ready to enable Storage uploads later:
1. In the Firebase Console (`gen-lang-client-0872216871`), open **Build → Storage** and click **Get Started** to initialize the default bucket (`gen-lang-client-0872216871.firebasestorage.app`).
2. Deploy Storage security rules:
   ```bash
   firebase deploy --only storage
   ```

### B. Deploy Firestore Composite Indexes
Deploy `/firestore.indexes.json` for high-volume filtered blog, enquiry, and analytics queries:
```bash
firebase deploy --only firestore:indexes
```

### C. Email/Password Sign-In (Optional)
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
