# Deployment Guide: Vercel & Render

Your project is now ready for deployment!

## 1. Backend (Render)
- Go to [Render](https://render.com).
- Create a new **Web Service**.
- Connect your repository.
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- **Environment Variables**:
  - `MONGO_URI`: Your MongoDB connection string.
  - `JWT_SECRET`: Your secret key.
  - `FRONTEND_URL`: Your Vercel app URL (add this after deploying frontend).

## 2. Frontend (Vercel)
- Go to [Vercel](https://vercel.com).
- Import your repository.
- Root Directory: `frontend`
- Framework Preset: `Vite`
- **Environment Variables**:
  - `VITE_API_URL`: Your Render backend URL.

## 3. Local Development
- Backend: Run `npm run dev` in the `backend` folder.
- Frontend: Run `npm run dev` in the `frontend` folder.
