# Portfolio deployment structure

The project is split into two deployable parts:

- `frontend/` contains the static portfolio, Firebase client, admin panel, assets, and resume.
- `backend/` contains the Express API, chatbot/RAG knowledge, and its own package manifest.

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and fill in the values you use.
2. Copy `frontend/config.example.js` to `frontend/config.js` and fill in the Firebase web app config.
3. From the repository root, run `npm install` and then `npm start`.
4. Open `http://localhost:3000`.

The backend serves `frontend/` locally. In production it runs as an API only when `NODE_ENV=production`.

## Deploy separately on Render

The root `render.yaml` defines a Render Blueprint with two services. In Render,
choose **New > Blueprint**, connect this repository, and sync the Blueprint.

### Backend

- Render uses `backend/`, runs `npm install`, and starts with `npm start`.
- Enter `GEMINI_API_KEY`, `FIREBASE_PROJECT_ID`, your `GITHUB_USERNAME`, and the exact frontend origin when prompted.
- The API health check is available at `/api/health`.

### Frontend

- Render deploys `frontend/` as a static site; it does not run `yarn start`.
- Enter the Firebase web app values from Firebase Project settings when prompted.
- The Blueprint sets the API URL from the backend service automatically and generates `config.js` during the frontend build.
- If Render assigns a different frontend URL than the one entered for `FRONTEND_ORIGIN`, update that backend variable to the exact static-site URL and redeploy the API.
- Publish the Firebase Firestore rules required by the admin features.

For local development, the API base URL defaults to an empty string. Keep the
generated `frontend/config.js` out of Git; it is ignored by `.gitignore`.
