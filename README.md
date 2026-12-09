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

## Deploy separately

### Backend

- Set the deployment root to `backend/`.
- Install command: `npm install`
- Start command: `npm start`
- Add the environment variables from `backend/.env.example` in the hosting dashboard.
- Set `FRONTEND_ORIGIN` to the exact deployed frontend origin.

### Frontend

- Deploy `frontend/` as a static site.
- Copy `frontend/config.example.js` to `frontend/config.js` and set the Firebase web app config before deployment.
- Set `window.PORTFOLIO_API_BASE_URL` in `frontend/api-config.js` to the backend's public origin (no trailing slash).
- Publish the Firebase Firestore rules required by the admin features.

The frontend API base URL defaults to an empty string for same-origin/local development.
