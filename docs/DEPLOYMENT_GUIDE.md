# Deployment Guide – Bengaluru CivicFix

Follow these step-by-step instructions to deploy **MongoDB Atlas**, the **Express Backend** (Render), and the **React Frontend** (Vercel) online.

---

## Step 1: Prepare MongoDB Atlas for Production
1. Log in to **MongoDB Atlas** -> **Security -> Network Access**.
2. Ensure `0.0.0.0/0` is allowed so cloud hosting servers (Render) can connect.
3. Copy your `MONGO_URI` from **Database -> Connect -> Drivers** (make sure `/bengaluru_civicfix` is included before `?`).
4. Never commit your real `backend/.env` or `MONGO_URI` to GitHub.

---

## Step 2: Push Code to GitHub
1. Create a new empty repository on GitHub (e.g., `bengaluru-civicfix`).
2. From the project root folder, verify `.env` files are ignored and push:
   ```powershell
   git status
   git remote add origin https://github.com/<YOUR_USERNAME>/bengaluru-civicfix.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 3: Deploy Backend on Render
1. Go to https://render.com and sign in with GitHub.
2. Click **New + -> Web Service** and connect your `bengaluru-civicfix` repository.
   *(Alternatively, use **New + -> Blueprint** to auto-detect `render.yaml`.)*
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `PORT` = `5000` (or leave Render's default `PORT`)
   - `MONGO_URI` = `<Your MongoDB Atlas connection string>`
   - `JWT_SECRET` = `<A strong random 64+ character secret>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `https://<your-vercel-app>.vercel.app` (update after Step 4)
   - `MAX_FILE_SIZE_MB` = `5`
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `{"success":true,"database":"connected"}`.
6. *(Optional)* To seed demo data into Atlas from Render Shell or locally once:
   ```bash
   npm run seed
   ```

> **Note on Uploaded Images in Free Cloud Tiers:** Render's free tier uses an ephemeral filesystem (local `uploads/` files reset on redeploy). For permanent production image storage, connect Cloudinary or AWS S3 in `backend/middleware/upload.js`.

---

## Step 4: Deploy Frontend on Vercel
1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New -> Project** and select your `bengaluru-civicfix` repository.
3. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api`
   - `VITE_UPLOADS_BASE_URL` = `https://<your-render-service>.onrender.com`
5. Click **Deploy**. (`frontend/vercel.json` is already included so page refreshes on `/citizen/dashboard` or `/admin/analytics` route cleanly to `index.html`.)
6. Copy your live Vercel URL (`https://...vercel.app`) and paste it into `CLIENT_URL` in Render's backend environment variables, then redeploy/restart the backend so CORS allows your live frontend!
