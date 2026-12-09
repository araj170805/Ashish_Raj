const fs = require('node:fs');
const path = require('node:path');

const firebase = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};
const apiBaseUrl = (process.env.PORTFOLIO_API_BASE_URL || '').replace(/\/+$/, '');
const missing = Object.entries(firebase)
  .filter(([, value]) => !value)
  .map(([key]) => `FIREBASE_${key.replace(/[A-Z]/g, letter => `_${letter}`).toUpperCase()}`);

if (!apiBaseUrl) missing.push('PORTFOLIO_API_BASE_URL');
if (missing.length) {
  throw new Error(`Missing Render build environment variables: ${missing.join(', ')}`);
}

const config = { apiBaseUrl, firebase };
fs.writeFileSync(
  path.join(__dirname, 'config.js'),
  `const CONFIG = ${JSON.stringify(config, null, 2)};\n`
);
