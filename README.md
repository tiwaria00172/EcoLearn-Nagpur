# 🌍 EcoLearn

**A Gamified Environmental Education Platform**

EcoLearn is a full-stack web application that makes environmental education engaging and interactive for students. It combines classroom management, gamified learning activities, and a competitive points system to inspire eco-awareness in a fun, meaningful way.

---

## 🌟 What It Does

- **Classroom System** — Teachers create virtual classrooms and invite students. Tasks and assessments are assigned per classroom, keeping content organized and targeted.
- **Gamified Learning** — Students earn points by completing eco-tasks and quizzes. Interactive mini-games reinforce environmental concepts through play.
- **Quiz Engine** — A timed, multiple-choice quiz system with automatic grading and score tracking.
- **Leaderboards** — A competitive ranking system that motivates students through friendly competition.
- **Role-Based Access** — Different experiences for Students, Teachers, and Admins, each with tailored dashboards and capabilities.

---

## 🏗 Architecture Overview

The application follows a **decoupled client-server architecture**:

```
┌─────────────┐       REST API        ┌──────────────┐        ORM         ┌────────────┐
│   Frontend  │  ◄──────────────────► │   Backend    │ ◄───────────────► │  Database   │
│  (SPA)      │     JSON / JWT Auth   │  (API Server)│   Query Builder   │ (Relational)│
└─────────────┘                       └──────────────┘                   └────────────┘
```

### Frontend
A single-page application built with a modern **JavaScript UI library** and bundled using a fast build tool. Client-side routing handles navigation, and a centralized HTTP client manages all API communication with automatic token handling.

### Backend
A **Node.js-based REST API** with modular route handlers for authentication, classrooms, tasks, quizzes, and leaderboards. Secured with JWT-based authentication and role middleware. Includes global error handling and health-check endpoints.

### Database
A **relational database** managed through a type-safe ORM layer. The schema models users, classrooms, memberships, tasks, quizzes, questions, and attempt records — all connected through well-defined relationships and constraints.
---
## 🔗 How Things Connect

1. **Auth Flow** — Users register/login through the API, receiving a signed token. The frontend stores this token and attaches it to every subsequent request via interceptors.
2. **Classroom → Content** — Each classroom acts as a container for tasks and quizzes. Teachers assign content to specific classrooms, and only enrolled students can access them.
3. **Points & Progress** — Completing tasks and quizzes awards points to the student's profile. These points feed into a global leaderboard that ranks all students.
4. **Role Gates** — API routes are protected by middleware that checks the user's role, ensuring students can't access teacher-only actions and vice versa.

---

## 🎮 Interactive Features

The platform includes embedded educational games that teach environmental concepts through hands-on interaction. Students can explore ecology-themed activities that contribute to their overall progress and points.

---

## 📦 Tech Summary

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | JavaScript SPA + CSS Framework          |
| Backend   | Node.js REST API                        |
| Database  | Relational DB with type-safe ORM        |
| Auth      | JWT-based token authentication          |
| Dev Tools | Hot-reload dev server, linting, bundler |

---
