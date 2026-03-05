# WordGroup

WordGroup is a Connections-style word puzzle game inspired by NYT Games.
Each puzzle has 16 words and the player must find 4 correct groups of 4 words.

## Tech Stack

- Frontend: React, TypeScript, Vite
- Auth: Firebase Authentication (username/password via Firebase email auth, Google, anonymous guest)
- Progress storage: Firebase Realtime Database

## Gameplay Rules

- Each puzzle contains 4 hidden categories:
- `VERY_EASY`
- `EASY`
- `MEDIUM`
- `TRICKY`
- A player selects 4 words and clicks `Submit`.
- Correct set: that group is solved and its category is revealed.
- Wrong set: mistake count increases.
- Maximum allowed mistakes: `4` (game over at 4).
- If a wrong guess has exactly 3 words from a real unsolved group, a `One away!` hint is shown.
- Categories stay hidden until solved.

## Project Structure

- `frontend/` React client implementing auth, puzzle logic, and progress persistence
- `backend/` legacy Spring service (not required for Netlify + Firebase deployment)

## Prerequisites

- Node.js `18+`
- npm `9+`
- Firebase project (free Spark plan)

## Firebase Setup (Free)

1. Create project in Firebase console.
2. Enable Authentication providers:
- Email/Password
- Anonymous
- Google (optional)
3. Create Realtime Database in test mode (or add stricter rules after setup).
4. Create a Web App in Firebase and collect config values.

## Frontend Environment Variables

Create `frontend/.env` using `frontend/.env.example`:

```bash
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

## Run Locally

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Build

```bash
cd frontend
npm run build
```

## Netlify Deployment (Free)

`netlify.toml` is included.

1. Push repo to GitHub.
2. In Netlify: Add new site -> Import from Git.
3. Select this repo.
4. Set environment variables in Netlify site settings:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_GOOGLE_CLIENT_ID` (optional)
5. Deploy.

### Google Login Redirect Setup

In Google Cloud OAuth client settings, add authorized redirect URIs:
- `http://localhost:5173`
- `https://YOUR_NETLIFY_SITE.netlify.app`

## Notes

- Usernames are case-insensitive.
- Guest progress persists across restarts because anonymous users get persistent Firebase user IDs.
- Solved puzzle history is stored per Firebase user, preventing repeat puzzles until progress reset.
