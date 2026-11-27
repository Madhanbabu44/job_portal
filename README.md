<<<<<<< HEAD
# Job Portal

This project contains a Vite/React frontend in `jobportal_frontend` and a JavaScript/Node.js/Express API in `jobportal_backend`. The API stores data in MongoDB. MongoDB Compass is a GUI client for that database; it is not a replacement for MongoDB Server.

Signup, login, and session restoration use the backend API and MongoDB. HR-created companies and jobs, candidate applications and profiles, company follows, interview feedback, and HR-published community posts are stored in MongoDB. HR users can review company followers and applicants' submitted profile details and download their resumes.

Accounts created before the signup form was connected to the API were demo-only and were not saved in MongoDB; create the account again after starting the updated backend.

## 1. Start MongoDB

Install MongoDB Community Server and MongoDB Compass. Start the MongoDB Server Windows service, then connect Compass to:

```text
mongodb://127.0.0.1:27017
```
 
The backend connects to the same server using `MONGODB_URI` in `jobportal_backend/.env`. The database `job_portal` appears in Compass after the app first writes data.

## 2. Start the backend

In PowerShell:

```powershell
Set-Location "C:\Madhan Code\Job Portal New\jobportal_backend"
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
npm install
npm run dev
```

Set `MONGODB_URI=mongodb://127.0.0.1:27017/job_portal` and replace `JWT_SECRET` with a random value at least 32 characters long. The API health check is [http://localhost:8000/api/health](http://localhost:8000/api/health).

If startup reports `EADDRINUSE` on port 8000, stop the old backend process in its terminal with `Ctrl+C` before restarting. Alternatively, set `PORT=8001` in the backend `.env` and `VITE_API_PROXY_TARGET=http://localhost:8001` in the frontend `.env`, then restart both services.

## 3. Start the frontend

Open a second PowerShell terminal:

```powershell
Set-Location "C:\Madhan Code\Job Portal New\jobportal_frontend"
npm install
npm run dev
```

Open the local Vite URL printed by the command, normally [http://localhost:5173](http://localhost:5173).

For backend integration-test instructions and API routes, see [jobportal_backend/README.md](./jobportal_backend/README.md).
=======
# job_portal
This is Freshers Job Portal
>>>>>>> 496ecf5a9ea5d3461ba0da82172e45b9b4945e02
