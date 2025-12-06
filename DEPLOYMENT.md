# Deployment Instructions

Your "Night Map" application is built and ready for deployment!

## Deploying to Vercel (Recommended)

Since this is a Next.js application, Vercel is the easiest place to host it.

1.  **Push to GitHub**:
    *   Initialize a git repository if you haven't (VS Code often does this for you).
    *   Commit all changes.
    *   Push to a GitHub repository.

2.  **Connect to Vercel**:
    *   Go to [Vercel.com](https://vercel.com) and sign up/login.
    *   Click "Add New..." -> "Project".
    *   Import your `night-map` repository from GitHub.

3.  **Configure Environment Variables**:
    *   In the Vercel Project Settings, find the **Environment Variables** section.
    *   Add **ALL** the variables from your `.env.local` file:
        *   `NEXT_PUBLIC_FIREBASE_API_KEY`
        *   `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
        *   `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
        *   `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
        *   `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
        *   `NEXT_PUBLIC_FIREBASE_APP_ID`

4.  **Deploy**:
    *   Click "Deploy".
    *   Wait a minute, and your app will be online globally!

## Verification

After deployment:
1.  Visit your new Vercel URL (e.g., `https://night-map-app.vercel.app`).
2.  Try logging in with `founder@email.com`.
3.  Verify the Admin Dashboard works.

## Mobile Optimization Notes
- The app uses `100dvh` to ensure it fits mobile screens perfectly without browser bar issues.
- The layout is locked (`overflow-hidden`) to feel like a native app.
- "Locate Me" uses high-accuracy GPS for mobile users.
