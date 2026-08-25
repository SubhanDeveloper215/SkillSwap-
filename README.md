# SkillSwap — AI-Powered Skill Exchange Platform

Users exchange skills with each other. Example: **User A** knows *Java* and wants to
learn *Design*; **User B** knows *Design* and wants to learn *Java*. The AI matcher
pairs them and explains *why* they match, and an AI helper can polish chat messages.

---

## ✨ Features
- 🔐 **Auth** — register/login with JWT + bcrypt-hashed passwords
- 👤 **Profiles** — skills you teach, skills you want, bio, profile image
- 🤖 **AI Skill Matching** — top‑5 partners with a friendly explanation (OpenAI, with a smart local fallback)
- 🔁 **Requests** — send / accept / reject swap requests (no duplicates)
- 💬 **Chat** — 1‑to‑1 messaging
- ✨ **AI Chat Suggestions** — rewrite your draft to be clearer/friendlier

## 🧱 Tech Stack
React (Vite) · Axios · Node.js · Express (MVC) · MongoDB (Mongoose) · JWT · bcryptjs · OpenAI

---

## 📁 Project Structure
```
SkillSwap/
├── backend/
│   ├── config/db.js                 # MongoDB connection
│   ├── controllers/                 # route logic
│   │   ├── userController.js        # register, login, profile, list/filter
│   │   ├── matchController.js       # AI skill matching
│   │   ├── requestController.js     # send/accept/reject
│   │   ├── chatController.js        # send/get messages
│   │   └── aiController.js          # AI message suggestion
│   ├── middleware/
│   │   ├── authMiddleware.js        # protect (JWT)
│   │   └── errorMiddleware.js       # 404 + error formatter
│   ├── models/                      # User, Request, Message (chat)
│   ├── routes/                      # /users /match /requests /chat /ai
│   ├── utils/                       # token, asyncHandler, openaiClient
│   ├── .env                         # secrets (git-ignored)
│   └── server.js                    # entry point
└── frontend/
    ├── src/
    │   ├── api/axios.js             # axios instance + token interceptor
    │   ├── context/AuthContext.jsx  # login/register/logout state
    │   ├── components/              # Navbar, ProtectedRoute
    │   ├── pages/                   # Login, Register, Dashboard, Profile, Matches, Chat
    │   ├── App.jsx / main.jsx / index.css
    └── .env                         # VITE_API_URL
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+ and npm
- A MongoDB connection string (free **MongoDB Atlas** or local MongoDB)
- (Optional) an **OpenAI API key** — the app works without it using a local fallback

### 1) Backend
```bash
cd backend
npm install
```
Edit `backend/.env`:
```
PORT=5055
NODE_ENV=development
MONGO_URI=<your MongoDB Atlas URI>
JWT_SECRET=<any long random string>
OPENAI_API_KEY=<optional>
```
Run it:
```bash
npm run dev
```
> API: http://localhost:5055 — health check at `/api/health`.
> Note: port **5000 was already in use** on this machine, so the default is **5055**.

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000. `frontend/.env` points to the API:
```
VITE_API_URL=http://localhost:5055/api
```

### First run tip
Register **two** users with complementary skills (User A teaches Java / wants Design,
User B teaches Design / wants Java), then open **Matches** to see the AI pairing.

---

## 📡 API Reference
Base URL: `http://localhost:5055/api`. Protected routes need header `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Body | Purpose |
|--------|----------|:----:|------|---------|
| POST | `/users/register` | – | `{name,email,password,skills[],wantToLearn[],bio,profileImage}` | Create account → returns user + token |
| POST | `/users/login` | – | `{email,password}` | Login → returns user + token |
| GET | `/users/profile` | ✅ | – | My profile |
| PUT | `/users/profile` | ✅ | any of `{name,bio,profileImage,skills[],wantToLearn[],password}` | Update profile |
| GET | `/users` | ✅ | `?skill=java` (optional) | All users (except me), optional skill filter |
| GET | `/match` | ✅ | – | Top‑5 AI matches `{aiEnabled, matches[]}` |
| POST | `/requests` | ✅ | `{receiverId}` | Send swap request (blocks duplicates) |
| GET | `/requests` | ✅ | – | My sent + received requests (populated) |
| PUT | `/requests/:id` | ✅ | `{status:"accepted"\|"rejected"}` | Respond (receiver only) |
| POST | `/chat` | ✅ | `{receiverId,message}` | Send a message |
| GET | `/chat/:userId` | ✅ | – | Conversation with a user |
| POST | `/ai/suggest` | ✅ | `{message}` | Improved version of a message |

### How AI matching works
1. Score every other user by skill overlap in **both directions**
   (they teach what I want ↔ I teach what they want — mutual scores highest).
2. Keep the top 5.
3. If an OpenAI key is set, ask the model for one‑line explanations; otherwise use
   clear locally‑generated reasons. Either way you always get useful matches.

---

## ☁️ Deployment

### MongoDB Atlas
1. Create a free cluster → **Database Access** (add a DB user) → **Network Access**
   (allow `0.0.0.0/0` for cloud hosts, or your host's IPs).
2. **Connect → Drivers** → copy the URI → set the password → use as `MONGO_URI`.

### Backend → Render
1. New **Web Service**, connect your repo, **Root Directory** = `backend`.
2. Build: `npm install` · Start: `node server.js`.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, `OPENAI_API_KEY` (optional),
   `NODE_ENV=production`. *(Render provides `PORT` automatically — the code already
   reads `process.env.PORT`.)*

### Frontend → Vercel
1. Import the repo, **Root Directory** = `frontend`, framework **Vite**.
2. Build: `npm run build` · Output: `dist`.
3. Environment variable: `VITE_API_URL=https://<your-render-app>.onrender.com/api`.

> Production tip: replace the open `app.use(cors())` with a whitelist of your Vercel
> domain, and keep `NODE_ENV=production` so error stack traces are hidden.

---

## 🔒 Security notes
- Passwords are hashed with bcrypt (never stored or returned in plain text).
- JWTs expire in 30 days; the `protect` middleware guards every private route.
- `.env` files are git‑ignored — never commit real secrets.
```
