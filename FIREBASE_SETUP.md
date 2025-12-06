# Firebase Setup Instructions

To enable the backend features (Authentication and Database), you need to configure Firebase.

1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Create a new project (e.g., "night-map-app").
3.  Register a web app (Project settings > General > Your apps > </> Web icon).
4.  Copy the `firebaseConfig` object values.
5.  Create a file named `.env.local` in the root of this project (`night-map/`).
6.  Paste the following content into `.env.local` and fill in your values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Enable Services in Firebase Console

1.  **Authentication**:
    *   Go to **Build > Authentication > Sign-in method**.
    *   Enable **Email/Password**.

2.  **Firestore Database**:
    *   Go to **Build > Firestore Database**.
    *   Click **Create Database**.
    *   Start in **Test mode** (for now).
    *   Choose a location.
