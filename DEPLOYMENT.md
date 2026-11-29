# Urban Air Quality Assistant - Deployment Guide

## 1. Backend Deployment (Render)

- **Service Type**: Web Service
- **Root Directory**: `backend`
- **Environment**: Node
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `NODE_ENV`: `production`
  - `PORT`: `10000` (or leave default assigned by Render)
  - `WAQI_API_KEY`: Your WAQI API token
  - `GOOGLE_API_KEY`: Your Google Gemini API key
  - `OPENAQ_API_KEY`: Optional fallback provider key

CORS is restricted in the backend to the production Vercel frontend and local
development origins; it is not configured through an environment variable.

---

## 2. Frontend Deployment (Vercel)

- **Framework Preset**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`
- **Environment Variables**:
  - `VITE_API_URL`: Your deployed Render backend URL + `/api` (e.g. `https://urban-air-quality-backend.onrender.com/api`)
