# ⬡ TaskFlow — Full-Stack Project Manager

A production-ready MERN + Next.js task management app with real-time collaboration, file uploads, Kanban boards, and JWT authentication.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), Plain CSS Modules |
| State | Zustand |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Real-time | WebSocket (`ws` library) |
| File Uploads | UploadThing |
| Testing | Jest + Supertest + React Testing Library |
| Deploy | Vercel (frontend) + Render (backend) |

---

## Project Structure

```
taskflow/
├── backend/
│   ├── models/          # User, Project, Task, Comment, Tag
│   ├── routes/          # auth, users, projects, tasks, comments, tags
│   ├── middleware/       # JWT auth middleware
│   ├── utils/           # JWT helpers, WebSocket setup
│   ├── tests/           # Jest + Supertest tests
│   └── server.js        # Express + HTTP + WebSocket server
└── frontend/
    ├── app/             # Next.js App Router pages
    ├── components/      # UI components
    ├── hooks/           # useWebSocket
    ├── lib/             # API client, UploadThing config
    ├── store/           # Zustand auth store
    ├── styles/          # Global CSS (no Tailwind)
    └── __tests__/       # React Testing Library tests
```

---

## ⚡ Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/taskflow.git
cd taskflow
```

---

### 2. Backend Setup

```bash
# Go to backend folder
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

```bash
# Start backend in development mode
npm run dev

# OR start in production mode
npm start
```

Backend runs at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
# Go to frontend folder (from project root)
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=ws://localhost:5000
UPLOADTHING_SECRET=sk_live_YOUR_KEY_FROM_UPLOADTHING_DASHBOARD
UPLOADTHING_APP_ID=YOUR_APP_ID
```

> Get your UploadThing keys at: https://uploadthing.com/dashboard

```bash
# Start frontend in development mode
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

### 4. Run Tests

**Backend tests (Jest + Supertest):**
```bash
cd backend
npm test
```

**Frontend tests (React Testing Library):**
```bash
cd frontend
npm test
```

---

## 🗄️ Database

### Local MongoDB (macOS)
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify running
mongosh
```

### Local MongoDB (Ubuntu/Debian)
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

### MongoDB Atlas (Cloud — recommended for deployment)
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get connection string
4. Replace `MONGODB_URI` in `.env`

---

## UploadThing Setup

1. Sign up at https://uploadthing.com
2. Create a new app
3. Copy `UPLOADTHING_SECRET` and `UPLOADTHING_APP_ID`
4. Paste into `frontend/.env.local`

The app supports **3 upload types**:
- `avatarUploader` — user profile pictures
- `taskAttachment` — task file attachments (images + PDFs)
- `projectCover` — project cover images

---

## Deployment

### Backend → Render.com

```bash
# Push to GitHub first
git add .
git commit -m "initial commit"
git push origin main
```

1. Go to https://render.com → New → Web Service
2. Connect your GitHub repo
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from `.env`

### Frontend → Vercel

```bash
npm install -g vercel
cd frontend
vercel
```

OR connect GitHub repo at https://vercel.com → New Project → select `frontend` as root directory.

Add environment variables:
- `NEXT_PUBLIC_API_URL` = your Render backend URL
- `NEXT_PUBLIC_WS_URL` = `wss://your-backend.onrender.com`
- `UPLOADTHING_SECRET` = from UploadThing dashboard
- `UPLOADTHING_APP_ID` = from UploadThing dashboard

---

## Features

### Authentication
- Register / Login / Logout
- JWT tokens stored in localStorage
- Protected routes (redirect to /auth/login)
- Editable profile + avatar upload

### Projects
- Create, read, update, delete projects
- Color coding + due dates
- Add/remove members (many-to-many relationship)
- Project cover image upload via UploadThing

### Tasks (Kanban Board)
- 4 columns: To Do → In Progress → Review → Done
- Create, edit, delete tasks
- Assign members, set priority, due date
- File attachments via UploadThing
- Tag tasks (many-to-many)
- Quick status change via progress bar
- Real-time updates via WebSocket

### Comments
- Add/delete comments on tasks
- Live updates per task

### Real-Time (WebSocket)
- Task create/update/delete broadcast to all project members
- Online users list shown in sidebar
- Auto-reconnect on disconnect

### Search & Filter
- Search projects by name
- Filter tasks by status, priority, assignee, tags

---

## Data Models & Relationships

```
User ──────────────────────────────────────
  ├── one-to-many → Projects (as owner)
  ├── many-to-many ↔ Projects (as member)   ← MANY-TO-MANY ✓
  ├── one-to-many → Tasks (as creator)
  └── one-to-many → Comments

Project ────────────────────────────────────
  └── one-to-many → Tasks                   ← ONE-TO-MANY ✓

Task ───────────────────────────────────────
  └── many-to-many ↔ Tags                   ← MANY-TO-MANY ✓

Tag ────────────────────────────────────────
  └── belongs to Project
```

**4 Mongoose Models:** User, Project, Task, Comment, Tag (5 total)
Each model has ≥ 5 fields (excluding _id, __v, timestamps).

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Current user |
| GET | /api/users/search | Search users |
| PUT | /api/users/profile | Update profile |
| PUT | /api/users/password | Change password |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Get project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| POST | /api/projects/:id/members | Add member |
| DELETE | /api/projects/:id/members/:userId | Remove member |
| GET | /api/tasks | List tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/comments | List comments |
| POST | /api/comments | Add comment |
| PUT | /api/comments/:id | Edit comment |
| DELETE | /api/comments/:id | Delete comment |
| GET | /api/tags | List tags |
| POST | /api/tags | Create tag |
| DELETE | /api/tags/:id | Delete tag |

---

## WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `project:join` | Client → Server | Join project room |
| `task:create` | Server → Client | New task created |
| `task:update` | Server → Client | Task updated |
| `task:delete` | Server → Client | Task deleted |
| `comment:new` | Server → Client | New comment |
| `users:online` | Server → Client | Online users list |
| `ping` / `pong` | Bidirectional | Heartbeat |

---

## Environment Variables Summary

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://...
JWT_SECRET=...
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend `.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=ws://localhost:5000
UPLOADTHING_SECRET=sk_live_...
UPLOADTHING_APP_ID=...
```

---

## Author

Built for MERN Stack Final Project — demonstrating full-stack mastery with real-time features, file uploads, and comprehensive testing.
