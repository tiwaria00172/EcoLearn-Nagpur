# 🌍 EcoLearn — Complete Technical Architecture & File Documentation

> **This document explains every file in the project, what it does, how it works, and exactly how every piece connects to every other piece.**

---

## 📁 Project Structure at a Glance

```
ecolearn/
├── .gitignore                          # Git ignore rules
├── README.md                           # Public-facing project overview
├── ARCHITECTURE.md                     # ← This file (full technical docs)
│
├── backend/                            # Node.js + Express REST API
│   ├── .env                            # Environment variables (DB URL, JWT secret, port)
│   ├── package.json                    # Backend dependencies & scripts
│   ├── server.js                       # ★ Application entry point — boots the API
│   ├── prisma/
│   │   └── schema.prisma              # ★ Database schema — defines ALL data models
│   └── src/
│       ├── middleware/
│       │   └── auth.js                # JWT verification & role-based access middleware
│       ├── controllers/
│       │   ├── authController.js      # Register, login, get-current-user logic
│       │   ├── classroomController.js # Create/join/list classrooms, student progress
│       │   ├── taskController.js      # Create/complete/list eco-tasks
│       │   ├── quizController.js      # Create/take/submit/grade quizzes
│       │   └── leaderboardController.js # Global leaderboard & admin stats
│       └── routes/
│           ├── auth.js                # Maps auth URLs → authController functions
│           ├── classrooms.js          # Maps classroom URLs → classroomController functions
│           ├── tasks.js               # Maps task URLs → taskController functions
│           ├── quizzes.js             # Maps quiz URLs → quizController functions
│           └── leaderboard.js         # Maps leaderboard URLs → leaderboardController functions
│
└── frontend/                           # React + Vite SPA
    ├── index.html                      # HTML shell — loads the React app
    ├── package.json                    # Frontend dependencies & scripts
    ├── vite.config.js                  # Vite dev server + API proxy config
    └── src/
        ├── main.jsx                   # ★ React entry point — mounts <App />
        ├── index.css                  # ★ Global design system (glassmorphism, animations)
        ├── App.jsx                    # ★ Router — maps URLs to page components
        ├── api/
        │   └── axios.js              # Centralized HTTP client with JWT auto-attach
        ├── context/
        │   └── AuthContext.jsx        # Global auth state (user, token, login/logout)
        ├── components/
        │   └── ProtectedRoute.jsx     # Route guard — blocks unauthenticated/wrong-role access
        └── pages/
            ├── Login.jsx              # Login form page
            ├── Register.jsx           # Registration form page
            ├── student/
            │   ├── StudentDashboard.jsx  # Student home — tasks, quizzes, classrooms, leaderboard
            │   └── StudentQuiz.jsx       # Timed quiz-taking interface with auto-grading
            ├── teacher/
            │   └── TeacherDashboard.jsx  # Teacher home — create tasks/quizzes, manage classrooms
            ├── admin/
            │   └── AdminDashboard.jsx    # Admin home — platform-wide analytics & leaderboard
            └── games/
                ├── GamesHub.jsx          # Games launcher — card grid of all available games
                ├── RecyclingGame.jsx      # Drag-and-drop recycling sorting game
                ├── ClimateTrivia.jsx      # Timed climate trivia quiz game
                ├── EcoCityGame.jsx        # City-building sustainability simulation
                └── TreeClickerGame.jsx    # Incremental tree-planting clicker game
```

---

## 🔗 The Big Picture — How Everything Connects

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER'S BROWSER                                │
│                                                                             │
│   index.html ──loads──▶ main.jsx ──renders──▶ App.jsx (Router)             │
│                              │                    │                         │
│                              │            ┌───────┴────────────┐            │
│                              │            │   ProtectedRoute   │            │
│                              │            │  (checks auth +    │            │
│                         AuthContext       │   role before       │            │
│                       (global state)      │   rendering page)   │            │
│                              │            └────────┬───────────┘            │
│                              │                     │                        │
│              ┌───────┬───────┼───────┬──────┬──────┘                        │
│              ▼       ▼       ▼       ▼      ▼                               │
│          Login  Register  Student  Teacher  Admin    Games                   │
│          Page    Page     Dash     Dash     Dash     Hub                     │
│              │       │       │       │      │         │                      │
│              └───────┴───────┴───┬───┴──────┘    ┌────┴────┐                │
│                                  │               │ Game    │                │
│                              axios.js            │ Pages   │                │
│                         (HTTP client with        └─────────┘                │
│                          JWT interceptor)                                    │
│                                  │                                          │
└──────────────────────────────────┼──────────────────────────────────────────┘
                                   │  HTTP Requests (JSON)
                                   │  Authorization: Bearer <JWT>
                                   ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND SERVER                                     │
│                                                                              │
│   server.js (Express app)                                                    │
│       │                                                                      │
│       ├── CORS middleware (allows frontend origin)                           │
│       ├── JSON body parser                                                   │
│       │                                                                      │
│       ├── /api/auth/*        ──▶ routes/auth.js       ──▶ authController     │
│       ├── /api/tasks/*       ──▶ routes/tasks.js      ──▶ taskController     │
│       ├── /api/classrooms/*  ──▶ routes/classrooms.js ──▶ classroomController│
│       ├── /api/quizzes/*     ──▶ routes/quizzes.js    ──▶ quizController     │
│       ├── /api/leaderboard/* ──▶ routes/leaderboard.js──▶ leaderboardController│
│       ├── /api/health        ──▶ Health check endpoint                       │
│       └── Global error handler                                               │
│                                                                              │
│       All protected routes pass through:                                     │
│           middleware/auth.js  →  verifyToken()  →  requireRole(...)          │
│                                                                              │
└──────────────────────────────────────────┬───────────────────────────────────┘
                                           │ Prisma ORM queries
                                           ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                        POSTGRESQL DATABASE (Neon)                             │
│                                                                              │
│   Defined by: prisma/schema.prisma                                           │
│                                                                              │
│   ┌──────┐    ┌───────────┐    ┌───────────────────┐                        │
│   │ User │◄──▶│ Classroom │◄──▶│ClassroomMembership│                        │
│   └──┬───┘    └─────┬─────┘    └───────────────────┘                        │
│      │              │                                                        │
│      │         ┌────┴─────┐                                                  │
│      │         ▼          ▼                                                  │
│      │     ┌──────┐  ┌──────┐                                               │
│      │     │ Task │  │ Quiz │                                               │
│      │     └──┬───┘  └──┬───┘                                               │
│      │        │         │                                                    │
│      │    ┌───┴───┐ ┌───┴─────┐  ┌──────────┐                              │
│      └───▶│UserTask│ │UserQuiz │  │ Question │                              │
│           └───────┘ └─────────┘  └──────────┘                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ BACKEND — File-by-File Breakdown

---

### `backend/.env` — Environment Variables

**What it does:** Stores sensitive configuration that should never be committed to git.

| Variable       | Purpose                                                  |
|----------------|----------------------------------------------------------|
| `DATABASE_URL` | PostgreSQL connection string (points to Neon cloud DB)   |
| `JWT_SECRET`   | Secret key used to sign and verify JWT tokens            |
| `PORT`         | Port the Express server listens on (default: `5000`)     |

**How it connects:** `server.js` loads this via `dotenv`. The `DATABASE_URL` is read by Prisma Client, and `JWT_SECRET` is used in `authController.js` (to sign tokens) and `middleware/auth.js` (to verify tokens).

---

### `backend/package.json` — Dependencies & Scripts

**Key dependencies and what they do:**

| Package            | Purpose                                                        |
|--------------------|----------------------------------------------------------------|
| `express`          | Web framework — handles HTTP routing and middleware             |
| `@prisma/client`   | Auto-generated database client — translates JS calls to SQL    |
| `bcryptjs`         | Password hashing — stores passwords as irreversible hashes     |
| `jsonwebtoken`     | JWT creation & verification — manages user sessions            |
| `cors`             | Cross-Origin Resource Sharing — allows frontend to call API    |
| `dotenv`           | Loads `.env` file into `process.env`                           |
| `nodemon` (dev)    | Auto-restarts server on file changes during development        |
| `prisma` (dev)     | CLI tool for migrations, schema push, Prisma Studio            |

**Scripts:**
- `npm start` → `node server.js` (production)
- `npm run dev` → `nodemon server.js` (development with auto-reload)

---

### `backend/server.js` — Application Entry Point ★

**What it does:** This is the file you run to start the backend. It creates an Express app, applies middleware, registers all routes, and starts listening.

**Step-by-step flow:**

1. `require('dotenv').config()` — Loads `.env` variables into `process.env`
2. Creates an Express `app` instance
3. Applies **CORS** middleware — allows the frontend origin to send requests with credentials
4. Applies `express.json()` — parses incoming JSON request bodies
5. **Registers route modules** — each line maps a URL prefix to a route file:
   - `/api/auth` → `routes/auth.js`
   - `/api/tasks` → `routes/tasks.js`
   - `/api/classrooms` → `routes/classrooms.js`
   - `/api/leaderboard` → `routes/leaderboard.js`
   - `/api/quizzes` → `routes/quizzes.js`
6. `/api/health` — simple health-check endpoint (returns `{ status: 'EcoLearn API running 🌱' }`)
7. **Global error handler** — catches any unhandled errors and returns 500
8. Starts listening on `PORT` (default 5000)

**How it connects:** This is the "spine" of the backend. Every API route file is plugged in here. The frontend's `axios.js` sends all requests to these `/api/*` endpoints.

---

### `backend/prisma/schema.prisma` — Database Schema ★

**What it does:** Defines the complete data model for the application. Prisma reads this file to generate a type-safe database client and manage migrations.

**Models and their relationships:**

#### `User`
- Fields: `id`, `name`, `email`, `passwordHash`, `role` (enum: STUDENT/TEACHER/ADMIN), `totalPoints`, `createdAt`
- **Has many:** `ClassroomMembership` (classrooms the user joined as student), `Classroom` (classrooms they created as teacher), `UserTask` (tasks completed), `Task` (tasks created), `Quiz` (quizzes created), `UserQuiz` (quiz attempts)

#### `Classroom`
- Fields: `id`, `name`, `teacherId`, `createdAt`
- **Belongs to:** one `User` (the teacher who created it)
- **Has many:** `ClassroomMembership` (enrolled students), `Task` (assigned tasks), `Quiz` (assigned quizzes)

#### `ClassroomMembership` (join table)
- Composite key: `[userId, classroomId]`
- **Purpose:** Links students to classrooms (many-to-many relationship)
- **Connects:** `User` ←→ `Classroom`

#### `Task`
- Fields: `id`, `title`, `description`, `pointsRewarded`, `createdById`, `classroomId`, `createdAt`
- **Belongs to:** one `User` (creator/teacher) and one `Classroom`
- **Has many:** `UserTask` (completion records)

#### `UserTask` (join table)
- Composite key: `[userId, taskId]`
- **Purpose:** Records which student completed which task and when
- **Connects:** `User` ←→ `Task`

#### `Quiz`
- Fields: `id`, `title`, `description`, `pointsRewarded`, `timeLimit` (in seconds), `createdById`, `classroomId`, `createdAt`
- **Belongs to:** one `User` (creator/teacher) and one `Classroom`
- **Has many:** `Question` (quiz questions), `UserQuiz` (student attempts)

#### `Question`
- Fields: `id`, `quizId`, `text`, `optionA/B/C/D`, `correctOption` (0-3 mapping A-D), `points`, `order`
- **Belongs to:** one `Quiz`
- **Cascade delete:** If a quiz is deleted, all its questions are auto-deleted

#### `UserQuiz` (join table)
- Composite key: `[userId, quizId]`
- Fields: `score` (raw points earned), `totalPoints` (scaled points awarded to profile), `completedAt`
- **Purpose:** Records quiz attempt results per student
- **Connects:** `User` ←→ `Quiz`

**How models connect to each other — the full relationship map:**

```
User (TEACHER) ──creates──▶ Classroom ──contains──▶ Task
                                │                      │
                                │                      ▼
User (STUDENT) ──enrolls──▶ ClassroomMembership   UserTask ──awards──▶ User.totalPoints
                                │
                                ▼
                            Classroom ──contains──▶ Quiz ──has──▶ Question
                                                      │
                                                      ▼
                                                   UserQuiz ──awards──▶ User.totalPoints
```

---

### `backend/src/middleware/auth.js` — Authentication Middleware

**What it does:** Provides two middleware functions that protect API routes.

#### `verifyToken(req, res, next)`
1. Extracts the `Authorization` header from the incoming request
2. Parses the JWT token from the `Bearer <token>` format
3. If no token → returns `401 Access denied`
4. Verifies the token using `JWT_SECRET`
5. If valid → decodes the payload `{ id, email, role }` and attaches it to `req.user`
6. Calls `next()` to pass control to the next middleware/controller

#### `requireRole(...roles)`
- **Higher-order function** — returns a middleware that checks `req.user.role`
- Usage: `requireRole('TEACHER')` or `requireRole('TEACHER', 'ADMIN')`
- If the user's role is not in the allowed list → returns `403 Access denied`

**How it connects:** Every protected route in `routes/*.js` uses these as middleware layers. Example chain: `Request → verifyToken → requireRole('STUDENT') → controller function`

---

### `backend/src/routes/auth.js` — Auth Route Definitions

**What it does:** Maps HTTP methods + URL paths to controller functions for authentication.

| Method | URL                | Middleware    | Controller   | Purpose                   |
|--------|-------------------|---------------|--------------|---------------------------|
| POST   | `/api/auth/register` | (none)     | `register`   | Create a new user account |
| POST   | `/api/auth/login`    | (none)     | `login`      | Authenticate & get token  |
| GET    | `/api/auth/me`       | `verifyToken` | `getMe`    | Get current user's profile|

**How it connects:** `server.js` mounts this at `/api/auth`. Login/Register pages on the frontend POST to these. The `/me` endpoint is used to verify a stored token is still valid.

---

### `backend/src/routes/classrooms.js` — Classroom Route Definitions

| Method | URL                              | Middleware                          | Controller            | Purpose                                  |
|--------|----------------------------------|-------------------------------------|-----------------------|------------------------------------------|
| GET    | `/api/classrooms/available`      | `verifyToken`, `requireRole('STUDENT')` | `getAllClassrooms`   | List all classrooms a student can join   |
| POST   | `/api/classrooms/:id/enroll`     | `verifyToken`, `requireRole('STUDENT')` | `enrollInClassroom`  | Student joins a classroom                |
| POST   | `/api/classrooms`                | `verifyToken`, `requireRole('TEACHER')` | `createClassroom`    | Teacher creates a new classroom          |
| GET    | `/api/classrooms/my-classrooms`  | `verifyToken`, `requireRole('TEACHER', 'ADMIN')` | `getMyClassrooms` | Teacher sees their classrooms + members  |
| GET    | `/api/classrooms/:id/progress`   | `verifyToken`, `requireRole('TEACHER', 'ADMIN')` | `getClassroomProgress` | Teacher views student task completion |

---

### `backend/src/routes/tasks.js` — Task Route Definitions

| Method | URL                            | Middleware                                | Controller       | Purpose                          |
|--------|--------------------------------|-------------------------------------------|------------------|----------------------------------|
| GET    | `/api/tasks/my-tasks`          | `verifyToken`, `requireRole('STUDENT')`   | `getMyTasks`     | Student gets pending tasks       |
| POST   | `/api/tasks/:taskId/complete`  | `verifyToken`, `requireRole('STUDENT')`   | `completeTask`   | Student marks a task as done     |
| POST   | `/api/tasks`                   | `verifyToken`, `requireRole('TEACHER')`   | `createTask`     | Teacher creates a new task       |
| GET    | `/api/tasks/all-tasks`         | `verifyToken`, `requireRole('TEACHER', 'ADMIN')` | `getTeacherTasks` | Teacher lists all their tasks |

---

### `backend/src/routes/quizzes.js` — Quiz Route Definitions

| Method | URL                              | Middleware                                | Controller          | Purpose                             |
|--------|----------------------------------|-------------------------------------------|---------------------|--------------------------------------|
| POST   | `/api/quizzes`                   | `verifyToken`, `requireRole('TEACHER')`   | `createQuiz`        | Teacher creates quiz + questions     |
| GET    | `/api/quizzes/my-quizzes`        | `verifyToken`, `requireRole('TEACHER', 'ADMIN')` | `getTeacherQuizzes` | Teacher lists their quizzes    |
| GET    | `/api/quizzes/assigned`          | `verifyToken`, `requireRole('STUDENT')`   | `getAssignedQuizzes`| Student sees pending quizzes         |
| GET    | `/api/quizzes/:quizId`           | `verifyToken`, `requireRole('STUDENT')`   | `getQuizForStudent` | Get quiz questions (no answers!)     |
| POST   | `/api/quizzes/:quizId/submit`    | `verifyToken`, `requireRole('STUDENT')`   | `submitQuiz`        | Student submits answers for grading  |

---

### `backend/src/routes/leaderboard.js` — Leaderboard Route Definitions

| Method | URL                             | Middleware                              | Controller       | Purpose                                |
|--------|---------------------------------|-----------------------------------------|------------------|----------------------------------------|
| GET    | `/api/leaderboard`              | `verifyToken`                           | `getLeaderboard` | Top 10 students by points (any role)   |
| GET    | `/api/leaderboard/admin-stats`  | `verifyToken`, `requireRole('ADMIN')`   | `getAdminStats`  | Full platform analytics (admin only)   |

---

### `backend/src/controllers/authController.js` — Auth Business Logic

**Three exported functions:**

#### `register(req, res)`
1. Extracts `{ name, email, password, role }` from request body
2. Validates all required fields are present
3. Validates `role` is one of `STUDENT`, `TEACHER`, `ADMIN` (defaults to `STUDENT`)
4. Checks if email already exists in DB → returns `409` if duplicate
5. Hashes the password using `bcrypt` with 12 salt rounds
6. Creates the user record in the database via Prisma
7. Generates a JWT token containing `{ id, email, role }`, expires in 7 days
8. Returns the token + user data (without password)

#### `login(req, res)`
1. Extracts `{ email, password }` from request body
2. Looks up the user by email in DB → returns `401` if not found
3. Compares submitted password with stored hash → returns `401` if mismatch
4. Generates a JWT token (same as register)
5. Returns the token + user data

#### `getMe(req, res)`
1. Uses `req.user.id` (attached by `verifyToken` middleware)
2. Fetches the user from DB with selected fields (no password hash)
3. Returns user profile

**How it connects:** Called by `routes/auth.js`. The JWT tokens it produces are stored by the frontend in `localStorage` and attached to every subsequent API call by `axios.js`.

---

### `backend/src/controllers/classroomController.js` — Classroom Business Logic

#### `createClassroom(req, res)`
- Teacher sends `{ name }`
- Creates a `Classroom` record with `teacherId` set to the logged-in user

#### `getMyClassrooms(req, res)`
- Fetches all classrooms where `teacherId` matches the logged-in teacher
- Includes nested data: enrolled members (with user details) and tasks

#### `enrollInClassroom(req, res)`
- Student sends classroom ID in URL params
- Checks classroom exists → checks not already enrolled → creates `ClassroomMembership`

#### `getClassroomProgress(req, res)`
- Teacher sends classroom ID in URL params
- Verifies they own the classroom
- Fetches all members with their completed tasks for that specific classroom
- Counts total tasks and calculates completion percentage per student

#### `getAllClassrooms(req, res)`
- Returns all classrooms (with teacher names) for students browsing what to join

---

### `backend/src/controllers/taskController.js` — Task Business Logic

#### `createTask(req, res)`
- Teacher sends `{ title, description, pointsRewarded, classroomId }`
- Verifies the classroom belongs to this teacher
- Creates a `Task` record linked to the classroom

#### `getMyTasks(req, res)`
- Fetches all classrooms the student is enrolled in
- Fetches all tasks in those classrooms
- **Filters out** tasks the student has already completed (via `UserTask` records)
- Returns pending tasks with classroom name and creator name

#### `getTeacherTasks(req, res)`
- Returns all tasks created by this teacher across all classrooms
- Includes completion counts

#### `completeTask(req, res)`
- Student sends task ID in URL params
- **Validates:** task exists → student is in the task's classroom → not already completed
- **Transaction:** Atomically creates `UserTask` record AND increments `user.totalPoints`
- Returns new point total and points earned

**How it connects:** The transaction ensures points are always consistent. The frontend's `StudentDashboard` uses `updatePoints()` from `AuthContext` to sync the UI.

---

### `backend/src/controllers/quizController.js` — Quiz Business Logic

#### `createQuiz(req, res)`
- Teacher sends `{ title, description, pointsRewarded, timeLimit, classroomId, questions: [...] }`
- Verifies classroom ownership
- Creates `Quiz` + all `Question` records in a single nested Prisma create

#### `getTeacherQuizzes(req, res)`
- Returns all quizzes by this teacher, with question counts and attempt counts

#### `getAssignedQuizzes(req, res)`
- Finds all classrooms the student is in
- Returns quizzes in those classrooms **that haven't been attempted yet**

#### `getQuizForStudent(req, res)`
- Returns quiz details + questions **without `correctOption` field**
- This prevents students from seeing answers in the API response
- Verifies student is enrolled in the quiz's classroom

#### `submitQuiz(req, res)`
- Receives `{ answers: { questionId: selectedOption } }`
- Checks: not already submitted
- Fetches questions **with** correct answers
- **Grades:** compares each answer to `correctOption`, calculates raw score
- **Scales points:** `pointsEarned = (score / totalPossible) × quiz.pointsRewarded`
- **Transaction:** Creates `UserQuiz` record + increments `user.totalPoints`
- Returns detailed results (per-question correct/incorrect, points earned)

---

### `backend/src/controllers/leaderboardController.js` — Leaderboard Business Logic

#### `getLeaderboard(req, res)`
- Queries top 10 users with `role: STUDENT`, ordered by `totalPoints` descending
- Returns `[{ rank, id, name, totalPoints }]`

#### `getAdminStats(req, res)`
- Runs multiple parallel queries using `Promise.all`:
  - Count of students, teachers, total tasks, completed tasks
  - Top 5 students by points
  - Sum of all points distributed
- Returns aggregated platform analytics

---

## 🖥️ FRONTEND — File-by-File Breakdown

---

### `frontend/index.html` — HTML Shell

**What it does:** The single HTML page that hosts the entire React SPA.

**Key elements:**
- Character encoding, viewport meta
- **SEO:** `<title>EcoLearn – Gamified Environmental Education</title>` + meta description
- **Google Fonts:** Preconnects to Google Fonts and loads the `Inter` font family (weights 300-800)
- `<div id="root">` — React mounts here
- `<script type="module" src="/src/main.jsx">` — loads the React app

**How it connects:** Vite injects this file at build time. The `#root` div is targeted by `main.jsx`.

---

### `frontend/package.json` — Dependencies & Scripts

**Core dependencies:**

| Package            | Purpose                                              |
|--------------------|------------------------------------------------------|
| `react`            | UI library — component-based rendering engine         |
| `react-dom`        | React renderer for the browser DOM                    |
| `react-router-dom` | Client-side routing — URL ↔ component mapping         |
| `axios`            | HTTP client — makes API calls to the backend          |

**Dev dependencies:**

| Package              | Purpose                                         |
|----------------------|-------------------------------------------------|
| `vite`               | Next-gen build tool — blazing-fast dev server    |
| `@vitejs/plugin-react` | React Fast Refresh for Vite                   |
| `tailwindcss`        | Utility-first CSS framework                     |
| `@tailwindcss/vite`  | TailwindCSS integration for Vite                 |
| `eslint` + plugins   | Code linting and quality checks                  |

**Scripts:**
- `npm run dev` → starts Vite dev server on port 5173 with hot-reload
- `npm run build` → creates production bundle in `dist/`
- `npm run preview` → serves production build locally

---

### `frontend/vite.config.js` — Build Tool Configuration

**What it does:** Configures the Vite development server and build pipeline.

**Key configuration:**
1. **Plugins:** Enables React and TailwindCSS
2. **Dev server port:** `5173`
3. **API Proxy:** `'/api' → 'http://localhost:5000'` — in development, any request to `/api/*` is transparently forwarded to the Express backend. This avoids CORS issues during development and means the frontend can use relative URLs like `/api/auth/login` instead of `http://localhost:5000/api/auth/login`.

**How it connects:** This proxy is the bridge between frontend dev server (port 5173) and backend (port 5000). The `axios.js` client uses `/api` as its base URL, and Vite routes those requests to Express.

---

### `frontend/src/main.jsx` — React Entry Point ★

**What it does:**
1. Imports global CSS (`index.css`)
2. Creates a React root on the `#root` DOM node
3. Renders `<App />` wrapped in `<StrictMode>`

**How it connects:** This is the bootstrap file. `index.html` loads it, and it renders `App.jsx` which sets up routing.

---

### `frontend/src/index.css` — Global Design System ★

**What it does:** Defines the entire visual identity of the application. Every component in the app references these styles.

**CSS custom properties (variables):**
```
--eco-green: #22c55e    (primary green)
--eco-emerald: #10b981  (secondary green)
--sky-blue: #0ea5e9     (accent blue)
```

**Key design system classes:**

| Class          | Purpose                                                        |
|----------------|----------------------------------------------------------------|
| `.glass-card`  | Glassmorphism effect — semi-transparent bg + backdrop blur      |
| `.gradient-text` | Green-to-blue gradient text (used for headings)               |
| `.btn-eco`     | Primary green gradient button with hover lift animation         |
| `.btn-outline` | Outlined green button for secondary actions                     |
| `.eco-input`   | Dark-themed form input with green focus glow                    |
| `.page-bg`     | Full-page dark background with floating gradient blobs          |
| `.sidebar`     | Fixed-width sidebar panel (260px) with subtle border            |
| `.badge`       | Pill-shaped status indicator (`.badge-green`, `.badge-blue`, etc.) |
| `.task-card`   | Card with hover-lift animation                                  |
| `.stat-card`   | Analytics metric card for admin dashboard                       |
| `.lb-row-1/2/3` | Gold/silver/bronze leaderboard row highlights                  |
| `.fade-in-up`  | Entrance animation (fade + slide up)                            |
| `.pulse-green` | Pulsing green glow (used on login page logo)                    |

**Game-specific animations:**
- `.tree-bounce` — gentle floating animation for trees
- `.game-particle` — particles flying out from click points
- `.notif-toast` — notification slide-in/fade-out
- `.fact-ticker` — scrolling eco-fact animation
- `.plant-btn` — button hover lift for tree planting
- `.pledge-btn` — shimmer gradient for pledge button
- `.screen-shake` — screen shake effect on threats
- `.threat-shake`, `.threat-bounce`, `.threat-pulse` — threat event animations
- `.combo-glow` — glowing border for combo multiplier
- `.tree-tile-hover` — hover zoom for forest grid tiles
- `.tree-mature-glow` — subtle glow on fully-grown trees
- `.rain-overlay` — CSS rain effect during rain weather

**How it connects:** Every page imports this via `main.jsx`. TailwindCSS utilities are used alongside these custom classes in all JSX components.

---

### `frontend/src/api/axios.js` — Centralized HTTP Client ★

**What it does:** Creates a pre-configured Axios instance that ALL components use to make API calls.

**Configuration:**
- `baseURL: '/api'` — all requests go to `/api/*` (proxied by Vite in dev, or served by same origin in production)
- `timeout: 10000` — requests abort after 10 seconds

**Request interceptor:**
- Before every outgoing request, checks `localStorage` for `ecolearn_token`
- If found, attaches it as `Authorization: Bearer <token>` header
- This is how every API call is automatically authenticated

**Response interceptor:**
- If any response returns `401 Unauthorized` (expired/invalid token):
  - Clears stored token and user data from `localStorage`
  - Redirects to `/login`
  - This creates auto-logout behavior for expired sessions

**How it connects:** Every page/component that makes API calls imports this module:
- `Login.jsx` → `api.post('/auth/login', ...)`
- `StudentDashboard.jsx` → `api.get('/tasks/my-tasks')`
- `TeacherDashboard.jsx` → `api.post('/tasks', ...)`
- etc.

---

### `frontend/src/context/AuthContext.jsx` — Global Authentication State ★

**What it does:** Provides a React Context that makes auth state (user info, token, login/logout functions) available to every component in the app without prop drilling.

**State:**
- `user` — object: `{ id, name, email, role, totalPoints }` or `null`
- `token` — JWT string or `null`

**Initialization:** On first load, reads from `localStorage` to persist sessions across page refreshes:
- `ecolearn_user` → parsed JSON → `user` state
- `ecolearn_token` → string → `token` state

**Exported functions (via `useAuth()` hook):**
- `login(userData, jwtToken)` — saves to state + `localStorage`
- `logout()` — clears state + `localStorage`
- `updatePoints(newPoints)` — updates just the `totalPoints` field (used after completing tasks/quizzes)

**How it connects:**
- `App.jsx` wraps the entire app in `<AuthProvider>`, making auth available everywhere
- `Login.jsx` / `Register.jsx` call `login()` after successful auth API calls
- `ProtectedRoute.jsx` reads `user` and `token` to decide access
- `StudentDashboard.jsx` reads `user.name`, `user.totalPoints` and calls `updatePoints()` after task completion
- All dashboards call `logout()` from their sign-out buttons

---

### `frontend/src/components/ProtectedRoute.jsx` — Route Guard

**What it does:** Wraps protected pages to prevent unauthorized access.

**Logic:**
1. Reads `user` and `token` from `AuthContext`
2. **No token/user?** → Redirect to `/login`
3. **Wrong role?** (e.g., student tries to access teacher route) → Redirect to their correct dashboard:
   - `STUDENT` → `/student-dashboard`
   - `TEACHER` → `/teacher-dashboard`
   - `ADMIN` → `/admin-dashboard`
4. **Authorized?** → Render the `children` (the actual page component)

**Usage in `App.jsx`:**
```jsx
<Route path="/student-dashboard" element={
  <ProtectedRoute allowedRoles={['STUDENT']}>
    <StudentDashboard />
  </ProtectedRoute>
} />
```

---

### `frontend/src/App.jsx` — Application Router ★

**What it does:** Defines every URL route in the application and maps it to a page component.

**Complete route table:**

| URL                    | Component          | Protection                     | Who can access |
|------------------------|--------------------|--------------------------------|----------------|
| `/login`               | `Login`            | Public                         | Anyone          |
| `/register`            | `Register`         | Public                         | Anyone          |
| `/student-dashboard`   | `StudentDashboard` | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/quiz/:quizId`        | `StudentQuiz`      | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/games`               | `GamesHub`         | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/games/recycling`     | `RecyclingGame`    | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/games/trivia`        | `ClimateTrivia`    | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/games/city`          | `EcoCityGame`      | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/games/tree-clicker`  | `TreeClickerGame`  | `ProtectedRoute(['STUDENT'])`  | Students only   |
| `/teacher-dashboard`   | `TeacherDashboard` | `ProtectedRoute(['TEACHER'])`  | Teachers only   |
| `/admin-dashboard`     | `AdminDashboard`   | `ProtectedRoute(['ADMIN'])`    | Admins only     |
| `/` or `/*`            | Redirect to `/login` | —                             | —              |

**Component hierarchy:**
```
<AuthProvider>          ← Global auth state
  <BrowserRouter>       ← Client-side routing
    <Routes>
      <Route ... />     ← Each route maps URL → Component
    </Routes>
  </BrowserRouter>
</AuthProvider>
```

---

### `frontend/src/pages/Login.jsx` — Login Page

**What it does:** Renders a login form with email and password fields.

**Flow:**
1. User enters credentials
2. On submit → `api.post('/auth/login', { email, password })`
3. Backend returns `{ token, user }`
4. Calls `AuthContext.login(user, token)` → saves to state + localStorage
5. Redirects based on role:
   - `STUDENT` → `/student-dashboard`
   - `TEACHER` → `/teacher-dashboard`
   - `ADMIN` → `/admin-dashboard`
6. Error handling: displays API error messages (wrong credentials, etc.)

**UI elements:** Glass-card container, gradient EcoLearn logo, form inputs with `.eco-input` class, `.btn-eco` submit button, link to Register page.

---

### `frontend/src/pages/Register.jsx` — Registration Page

**What it does:** Renders a registration form with name, email, password, and role selector.

**Flow:**
1. User fills in details and selects role (Student/Teacher/Admin)
2. On submit → `api.post('/auth/register', { name, email, password, role })`
3. Backend creates user, hashes password, returns `{ token, user }`
4. Auto-logs in via `AuthContext.login()` and redirects to role-specific dashboard

**Key detail:** Registration immediately logs the user in — no email verification step.

---

### `frontend/src/pages/student/StudentDashboard.jsx` — Student Dashboard ★

**What it does:** The main hub for students. A tabbed interface with sidebar navigation.

**Tabs and their data sources:**

| Tab          | Data Source (API call)                         | What it shows                              |
|--------------|-----------------------------------------------|--------------------------------------------|
| Tasks        | `GET /api/tasks/my-tasks`                     | Pending eco-tasks the student can complete  |
| Quizzes      | `GET /api/quizzes/assigned`                   | Assigned quizzes not yet attempted          |
| Classrooms   | `GET /api/classrooms/available`               | Available classrooms to join                |
| Leaderboard  | `GET /api/leaderboard`                        | Top 10 students by points                   |

**Embedded Leaderboard component:** A mini-component defined inside the same file that fetches and displays the top 5 or 10 students.

**Key interactions:**
- **Complete Task:** Calls `POST /api/tasks/:taskId/complete` → updates points via `AuthContext.updatePoints()` → removes task from list → shows toast notification
- **Enroll in Classroom:** Calls `POST /api/classrooms/:id/enroll` → refreshes all data → shows toast
- **Take Quiz:** Navigates to `/quiz/:quizId`
- **Play Games:** Navigates to `/games`

**Data fetch pattern:** On mount, `fetchData()` fires 4 parallel API calls using `Promise.all` to load all tabs at once.

---

### `frontend/src/pages/student/StudentQuiz.jsx` — Quiz Taking Interface

**What it does:** A full-screen timed quiz experience with one question displayed at a time.

**Flow:**
1. **Load quiz:** `GET /api/quizzes/:quizId` → receives questions (without correct answers)
2. **Timer:** Starts a countdown from `quiz.timeLimit` seconds. When it hits 0, auto-submits.
3. **Question navigation:** Previous/Next buttons, progress bar showing current position
4. **Answer selection:** Click an option → stored in `answers` state as `{ questionId: optionIndex }`
5. **Submit:** `POST /api/quizzes/:quizId/submit` with all answers
6. **Results screen:** Shows score, points earned, and per-question review (correct ✅ / wrong ❌ with right answers revealed)

**Key features:**
- Timer goes red and pulses when under 30 seconds
- Submit button only enables when all questions are answered
- Points automatically synced to `AuthContext` after submission
- One-time-only: API prevents re-submission (409 if already attempted)

---

### `frontend/src/pages/teacher/TeacherDashboard.jsx` — Teacher Dashboard ★

**What it does:** The teacher's control panel for managing eco-education content.

**Tabs:**

#### ➕ Create Task
- Form: title, description, points reward, classroom dropdown
- Submits to `POST /api/tasks`
- Pre-populates classroom dropdown from fetched classrooms

#### 🧠 Create Quiz
- Form: quiz title, description, total points, time limit, classroom dropdown
- **Dynamic question builder:**
  - Add/remove questions
  - Each question has: text, 4 options (A-D), radio buttons to mark correct answer, points
  - Questions are sent as a nested array in the API payload
- Submits to `POST /api/quizzes`

#### 🏫 Classroom Management
- **Create classroom:** Simple name input → `POST /api/classrooms`
- **View classrooms:** Card grid showing each classroom with student count and task count
- Click "View Progress" → switches to Progress tab

#### 📊 Student Progress
- Classroom selector buttons at top
- For each student in the selected classroom:
  - Name, email, total points
  - Completed tasks count / total tasks
  - Visual progress bar (percentage)
- Data from `GET /api/classrooms/:id/progress`

---

### `frontend/src/pages/admin/AdminDashboard.jsx` — Admin Dashboard

**What it does:** Platform-wide analytics and oversight.

**Data sources:**
- `GET /api/leaderboard/admin-stats` → aggregate statistics
- `GET /api/leaderboard` → top 10 students

**Displayed metrics (StatCard components):**
- 🎓 Total Students
- 📚 Total Teachers
- 📋 Tasks Created
- ✅ Tasks Completed
- ⭐ Total Points Distributed
- 🌍 Eco Impact (decorative)

**Additional sections:**
- **Task Completion Rate** — progress bar showing `completedTasks / (totalTasks × totalStudents) × 100%`
- **Global Leaderboard** — top 10 students with gold/silver/bronze styling

---

### `frontend/src/pages/games/GamesHub.jsx` — Games Launcher

**What it does:** Displays a card grid of all available educational mini-games.

**Games listed:**

| Game               | Route               | Difficulty | Points | Icon |
|--------------------|---------------------|------------|--------|------|
| Eco Recycling Master | `/games/recycling` | Easy       | 150    | ♻️   |
| Climate Action Trivia | `/games/trivia`  | Medium     | 200    | 🌍   |
| Eco City Planner   | `/games/city`       | Medium     | 250    | 🌇   |
| Plant a Tree       | `/games/tree-clicker` | Easy     | 200    | 🌱   |

**UI elements:** Purple gradient hero banner showing player level (calculated as `Math.floor(points / 200) + 1`), Back to Dashboard button, game cards with colored accents, "Play Now" buttons routing to each game.

---

### `frontend/src/pages/games/RecyclingGame.jsx` — Recycling Sorting Game

**What it does:** An interactive drag-and-drop game where students sort waste items into the correct recycling bins. Teaches waste categorization.

---

### `frontend/src/pages/games/ClimateTrivia.jsx` — Climate Trivia Game

**What it does:** A timed quiz game with environmental science questions. Players race against the clock to answer correctly.

---

### `frontend/src/pages/games/EcoCityGame.jsx` — Eco City Builder Game

**What it does:** A simulation game where students make decisions to build a sustainable city. Teaches sustainability concepts like renewable energy, waste management, and urban planning.

---

### `frontend/src/pages/games/TreeClickerGame.jsx` — Tree Planting Clicker Game

**What it does:** An incremental/idle game where students plant and grow virtual trees. The largest game file (55KB). Features include:
- Click to plant and water trees
- Multiple tree species to unlock
- Water resource management with weather system (rain/storm boosts, heat reduces regen)
- CO₂ absorption tracking
- Real-life tree planting pledge system
- Visual forest grid showing all planted trees
- Eco-facts ticker with environmental education content
- Achievements/milestones

---

## 🔄 Complete Request/Response Lifecycle

Here's how a **student completing a task** flows through the entire system:

```
1. Student clicks "Complete Task" on StudentDashboard.jsx
   │
2. completeTask(taskId) calls api.post(`/tasks/${taskId}/complete`)
   │
3. axios.js interceptor attaches JWT:
   │  Authorization: Bearer eyJhbGciOi...
   │
4. Vite proxy forwards to http://localhost:5000/api/tasks/5/complete
   │
5. Express matches route: POST /api/tasks/:taskId/complete
   │  → routes/tasks.js
   │
6. Middleware chain executes:
   │  verifyToken() → decodes JWT → sets req.user = { id: 7, role: 'STUDENT' }
   │  requireRole('STUDENT') → user.role is STUDENT → ✅ passes
   │
7. taskController.completeTask() executes:
   │  a. Validates task exists (Prisma query)
   │  b. Checks student is in the task's classroom (ClassroomMembership query)
   │  c. Checks task not already completed (UserTask query)
   │  d. Transaction: creates UserTask + increments User.totalPoints
   │
8. Response: { message, pointsEarned: 25, totalPoints: 150 }
   │
9. Back in StudentDashboard.jsx:
   │  a. updatePoints(150) → updates AuthContext state + localStorage
   │  b. Removes task from local state (no re-fetch needed)
   │  c. Shows toast: "🌱 Task completed! You earned 25 points."
```

---

## 🔐 Authentication Flow — Complete Walkthrough

```
┌─ REGISTRATION ─────────────────────────────────────────────────────┐
│                                                                     │
│  Register.jsx                    authController.register()          │
│  ┌──────────┐   POST /auth/     ┌──────────────┐                  │
│  │ Form:    │──register────────▶│ 1. Validate  │                  │
│  │ name     │                   │ 2. Check dup │                  │
│  │ email    │                   │ 3. bcrypt    │                  │
│  │ password │                   │    hash pw   │                  │
│  │ role     │                   │ 4. Create    │                  │
│  └──────────┘                   │    user in   │                  │
│       ▲                         │    Prisma DB │                  │
│       │   { token, user }       │ 5. Sign JWT  │                  │
│       └─────────────────────────│ 6. Return    │                  │
│                                 └──────────────┘                  │
│  AuthContext.login(user, token)                                    │
│  └─▶ localStorage.setItem('ecolearn_token', token)                │
│  └─▶ localStorage.setItem('ecolearn_user', JSON.stringify(user))  │
│  └─▶ navigate('/student-dashboard')                                │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─ SUBSEQUENT REQUESTS ──────────────────────────────────────────────┐
│                                                                     │
│  axios.js interceptor                middleware/auth.js              │
│  ┌──────────────────┐               ┌──────────────────┐           │
│  │ Read token from  │─── Bearer ───▶│ Extract token    │           │
│  │ localStorage     │    header      │ jwt.verify()     │           │
│  └──────────────────┘               │ req.user = {     │           │
│                                     │   id, email, role │           │
│                                     │ }                 │           │
│                                     └──────────────────┘           │
│                                                                     │
│  If 401 response:                                                   │
│  └─▶ axios.js response interceptor clears localStorage             │
│  └─▶ window.location.href = '/login'                               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Diagrams

### Points System

```
Student earns points from TWO sources:

1. Task Completion:
   POST /tasks/:id/complete
   └─▶ User.totalPoints += task.pointsRewarded
   └─▶ Creates UserTask record (prevents double-completion)

2. Quiz Submission:
   POST /quizzes/:id/submit
   └─▶ Score = sum of points for correct answers
   └─▶ pointsEarned = (score / totalPossible) × quiz.pointsRewarded
   └─▶ User.totalPoints += pointsEarned
   └─▶ Creates UserQuiz record (prevents re-submission)

Both use Prisma $transaction to ensure atomicity (points increment
and record creation happen together or not at all).

Points feed into:
└─▶ Leaderboard (GET /leaderboard) — top 10 by totalPoints
└─▶ Admin Stats (GET /leaderboard/admin-stats) — aggregate sum
└─▶ StudentDashboard sidebar — live display via AuthContext
```

### Classroom → Content Flow

```
Teacher creates Classroom
     │
     ├──▶ Teacher creates Task (assigned to classroom)
     │         ↓
     │    Student (enrolled in classroom) sees task in "My Tasks"
     │         ↓
     │    Student completes task → earns points
     │
     └──▶ Teacher creates Quiz (assigned to classroom)
               ↓
          Student (enrolled in classroom) sees quiz in "Assigned Quizzes"
               ↓
          Student takes quiz → graded → earns scaled points
```

---

## 🛠️ Technology Stack Summary

| Layer          | Technology              | Version | Purpose                        |
|----------------|------------------------|---------|--------------------------------|
| **Frontend**   | React                  | 19.2    | Component-based UI             |
|                | React Router DOM       | 7.13    | Client-side routing            |
|                | Axios                  | 1.13    | HTTP client                    |
|                | TailwindCSS            | 4.2     | Utility CSS framework          |
|                | Vite                   | 7.3     | Dev server + bundler           |
| **Backend**    | Node.js                | —       | JavaScript runtime             |
|                | Express                | 5.2     | Web server framework           |
|                | Prisma                 | 5.22    | Type-safe ORM                  |
|                | bcryptjs               | 3.0     | Password hashing               |
|                | jsonwebtoken           | 9.0     | JWT auth tokens                |
|                | CORS                   | 2.8     | Cross-origin requests          |
|                | dotenv                 | 17.3    | Environment variables          |
| **Database**   | PostgreSQL (Neon)      | —       | Cloud-hosted relational DB     |
| **Dev Tools**  | Nodemon                | 3.1     | Auto-restart on file changes   |
|                | ESLint                 | 9.39    | Code quality / linting         |

---

*Built with 🌱 for a greener tomorrow.*
*© 2026 EcoLearn. All rights reserved.*
