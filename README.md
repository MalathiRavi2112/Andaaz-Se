# Andaaz Se – AI-Powered Traditional Recipe Generator

> **"Preserving Traditions, One Recipe at a Time."**

**Andaaz Se** converts family cooking videos into structured, beginner-friendly recipes by analyzing both **spoken narration (audio)** and **kitchen actions (video frames)**, then combining them without inventing unstated ingredient quantities or cooking times.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Lucide Icons, Axios
- **Backend:** Node.js, Express.js, Multer, `fluent-ffmpeg` + `ffmpeg-static` + `ffprobe-static`
- **Database:** MongoDB (Mongoose)
- **AI Pipeline:** Google Gemini (`gemini-3.5-flash-lite`) or OpenAI Whisper (`whisper-1`) + Vision (`gpt-4o-mini`) + LLM (`gpt-4o`)

## Local Development

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**
   Copy `server/.env.example` to `server/.env` and set your MongoDB URI, JWT secret, and either `GEMINI_API_KEY` or `OPENAI_API_KEY`.
   *(If no AI key is provided, the Upload page lets you run the full video upload + `ffmpeg` extraction flow in **Demo Mode**.)*

3. **Start MongoDB, Backend, and Frontend**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

---

## Hosting in Production

### Prerequisites
1. **MongoDB Atlas (Free Tier)**: Create a cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add a database user, allow network access (`0.0.0.0/0` for cloud hosts), and copy your `MONGODB_URI` connection string.
2. **Git Repository**: Push this project to GitHub/GitLab (make sure `server/.env` stays gitignored so API keys are never committed!).

### Option A: Single-Service Deploy on Render or Railway (Recommended)
Express serves both the API (`/api/*`), uploaded media (`/uploads/*`), and the built React frontend (`client/dist`) from one Node service:

- **Render**: Connect your GitHub repo and use the included [`render.yaml`](./render.yaml) Blueprint (or create a Web Service with Build Command `npm run install:all && npm run build` and Start Command `npm start`).
- **Railway**: Create a new project from your GitHub repo (uses `Dockerfile` or Build `npm run install:all && npm run build`, Start `npm start`).
- **Required Environment Variables**:
  - `NODE_ENV=production`
  - `SERVE_CLIENT=true`
  - `MONGODB_URI=<your MongoDB Atlas URI>`
  - `JWT_SECRET=<random 32+ char secret>`
  - `GEMINI_API_KEY=<your Gemini key>` *(or `OPENAI_API_KEY=<your OpenAI key>`)*
  - `CLIENT_URL=*` *(or your exact hosted domain)*

> **Note on Uploaded Videos:** On ephemeral free-tier containers, files inside `server/uploads` reset on redeploy/sleep. Mount a persistent volume and set `UPLOADS_DIR=/data/uploads` for durable video storage.

### Option B: Split Hosting (Vercel Frontend + Render/Railway Backend)
1. Deploy the backend (`server`) on Render/Railway with `SERVE_CLIENT=false` and `CLIENT_URL=https://your-app.vercel.app`.
2. Deploy `client/` on Vercel with Build Command `npm run build`, Output Directory `dist`, and environment variable `VITE_API_BASE_URL=https://your-backend-url`.
