# WordGroup

WordGroup is a Connections-style word puzzle game inspired by NYT Games.
Each puzzle has 16 words and the player must find 4 correct groups of 4 words.

## Tech Stack

- Backend: Java 17, Spring Boot, Maven
- Frontend: React, TypeScript, Vite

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

- `backend/` Spring Boot API serving puzzle data
- `frontend/` React client implementing the game UI and game rules

## Prerequisites

- Java `17+`
- Maven `3.9+`
- Node.js `18+`
- npm `9+`

## Run Locally

1. Start backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at `http://localhost:8080`.

2. Start frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

3. Optional: enable Google login

Set environment variables before starting backend:

```bash
export GOOGLE_CLIENT_ID=your-google-client-id
export GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## API

### Authentication

#### `POST /api/auth/register`

Create a new account and start a session.

Request body:

```json
{
  "username": "player1",
  "password": "secret123"
}
```

#### `POST /api/auth/login`

Login with username/password and start a session.

#### `POST /api/auth/guest`

Start a guest session (no account required). Guest progress is persisted to disk.

Optional request body to resume an existing guest identity:

```json
{
  "guestId": "guest-uuid"
}
```

#### `GET /api/auth/google/enabled`

Returns whether Google OAuth credentials are configured on the backend.

All auth endpoints return:

```json
{
  "token": "session-token",
  "username": "player1",
  "guest": false,
  "guestId": null
}
```

Use the token in header `X-Auth-Token` for puzzle endpoints.

### Puzzles

### `GET /api/puzzles/next`

Returns one random unsolved puzzle for the current user/session.

Sample response shape:

```json
{
  "puzzleId": "puzzle-1",
  "groups": [
    {
      "difficulty": "VERY_EASY",
      "category": "Colors",
      "words": ["RED", "BLUE", "GREEN", "YELLOW"]
    }
  ],
  "words": ["GREEN", "COW", "INDEX", "SUNSET", "..."]
}
```

### `POST /api/puzzles/{puzzleId}/complete`

Marks a puzzle as solved for the current user/session so it will not be served again.

### `POST /api/puzzles/progress/reset`

Clears solved history for the current user/session.

## Build and Test

Backend:

```bash
cd backend
mvn test
```

Frontend:

```bash
cd frontend
npm run build
```

## Deployment (Netlify + Render)

Use Netlify for frontend and Render for backend.

1. Deploy backend to Render:
```bash
# from repo root
# render.yaml already configures backend service
```
- Set backend env vars in Render:
  - `APP_OAUTH_FRONTEND_BASE_URL=https://YOUR_NETLIFY_SITE.netlify.app`
  - `APP_CORS_ALLOWED_ORIGINS=https://YOUR_NETLIFY_SITE.netlify.app,http://localhost:5173`
  - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (optional, for Google login)

2. Deploy frontend to Netlify:
- Netlify picks `netlify.toml` automatically.
- Set Netlify build env vars:
  - `VITE_BACKEND_BASE_URL=https://YOUR_RENDER_BACKEND.onrender.com`
  - `VITE_API_BASE_URL=https://YOUR_RENDER_BACKEND.onrender.com/api`
  - `VITE_GOOGLE_LOGIN_URL=https://YOUR_RENDER_BACKEND.onrender.com/oauth2/authorization/google`

3. Google OAuth console setup (if enabled):
- Authorized redirect URI:
  - `https://YOUR_RENDER_BACKEND.onrender.com/login/oauth2/code/google`

## How to Add More Puzzles

Add new `PuzzleTemplate` entries in:

- `backend/src/main/java/com/wordgroup/game/service/PuzzleCatalog.java`

Requirements for each puzzle:

- Exactly 4 groups
- Exactly 4 words per group
- Prefer distinct words across all 16 words to avoid ambiguity in gameplay

## Notes

- CORS is configured for frontend dev origin `http://localhost:5173`.
- Puzzle catalog is in-memory, but auth/progress data is saved to `backend/data/player-data.json`.
- Google login can be enabled by setting `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
