# Job Portal backend

The backend is plain JavaScript running on Node.js and Express. It uses MongoDB through Mongoose and does not require TypeScript or a compilation step.

## Requirements

- Node.js 20 or newer
- MongoDB Community Server (local) or MongoDB Atlas
- MongoDB Compass is optional and is used to view/manage the MongoDB server

## Configure MongoDB and Compass

MongoDB Compass is a database GUI, not the database server itself. Install and start MongoDB Community Server first. On Windows, start the **MongoDB Server** service from the Services app if it is not already running.

In Compass, connect with:

```text
mongodb://127.0.0.1:27017
```

In the backend `.env`, use the same server and choose the app database:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/job_portal
```

The `job_portal` database and its collections are created automatically when the app first writes data. Refresh Compass after registering or creating a job to see them. For Atlas, replace the URI with the connection string from your Atlas cluster and allow your machine's IP.

## Configure and run the backend

From PowerShell:

```powershell
Set-Location "C:\Madhan Code\Job Portal New\jobportal_backend"
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm install
npm run dev
```

Set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters in `.env`. The API listens on `http://localhost:8000`; verify it at `http://localhost:8000/api/health`. Use `npm start` for a normal (non-watch) launch. SMTP settings are only needed for password-reset email.

If the selected port is already in use, stop the existing server or change `PORT` and update `VITE_API_PROXY_TARGET` in the frontend environment file to match.

## Run the frontend

Open a second PowerShell terminal:

```powershell
Set-Location "C:\Madhan Code\Job Portal New\jobportal_frontend"
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Vite/React app starts separately from the API.

## Deploy with Vercel and Render

Set the Vercel project root directory to `jobportal_frontend`. Its `vercel.json` rewrites `/api/*` requests to the Render API, keeping API calls and session cookies same-origin in the browser. Keep `VITE_API_BASE_URL=/api`; `VITE_API_PROXY_TARGET` is only for local Vite development.

On Render, set `CLIENT_URL` to the exact deployed Vercel origin, including `https://` and excluding any path or trailing slash. Redeploy Vercel after changing `vercel.json`, and verify the API at `https://<your-render-service>.onrender.com/api/health`.

## Tests

The integration test creates and drops its database. Use only a disposable MongoDB database with a name ending in `_test`:

```powershell
$env:MONGODB_TEST_URI = "mongodb://127.0.0.1:27017/jobportal_backend_workflows_test"
npm test
```

Never point `MONGODB_TEST_URI` at your normal development or production database.

## API overview

- Auth: `/api/auth/register/candidate`, `/api/auth/register/hr`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/change-password`
- Jobs: `/api/jobs` (public feed and HR create/edit/status/delete), `/api/jobs/:jobId/apply`, `/api/jobs/:jobId/save`
- Companies: `/api/companies`, `/api/companies/:companyId`, `/api/companies/:companyId/follow`, `/api/companies/following`
- Candidate data: `/api/candidates/me/profile`, `/api/candidates/me/resume`, `/api/candidates/me/dashboard`, `/api/candidates/me/saved`
- Applications: `/api/applications`, `/api/applications/:applicationId/status`
- Community: `/api/community/posts` (candidate interview feedback and published feed)
- HR data: `/api/hr/dashboard`, `/api/hr/jobs`, `/api/hr/applicants`, `/api/hr/applicants/:applicationId/profile`, `/api/hr/applicants/:applicationId/resume`, `/api/hr/followers`, `/api/hr/company`, `/api/hr/posts`
- Notifications: `/api/notifications`, `/api/notifications/:notificationId/read`, `/api/notifications/read-all`

The Socket.IO server shares the API origin and authenticates with the HTTP-only session cookie.

## Security

Passwords are hashed with bcrypt; password-reset tokens are random, hashed at rest, short-lived, and single-use. Sessions are HTTP-only cookies. Auth and password-recovery endpoints are rate-limited. Never commit `.env`; use HTTPS and production secrets when deploying.
