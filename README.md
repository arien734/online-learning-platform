# LearnPath — Online Learning Platform

A full-stack web application built with **Node.js**, **Express**, **MongoDB**, and vanilla JS frontend.

---

## Project Structure

```
learnpath/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/auth.js     # JWT protect + role-based access
│   ├── models/
│   │   ├── User.js            # User schema (learner / instructor / admin)
│   │   └── Course.js          # Course + Lessons schema
│   ├── routes/
│   │   ├── auth.js            # POST /api/auth/register|login, GET /api/auth/me
│   │   ├── courses.js         # CRUD + enroll + progress
│   │   └── users.js           # Dashboard, profile, password
│   ├── seed.js                # Seed demo data
│   └── server.js              # Express entry point
├── frontend/
│   ├── css/style.css
│   ├── js/
│   │   ├── api.js             # All API calls (fetch wrapper)
│   │   └── app.js             # UI logic, routing, auth state
│   └── index.html             # Single-page app shell
├── .env.example
└── package.json
```

---

## Quick Start

### 1. Prerequisites
- [Node.js](https://nodejs.org) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Install dependencies
```bash
cd learnpath
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env and set your MONGO_URI and a strong JWT_SECRET
```

### 4. Seed sample data (optional)
```bash
node backend/seed.js
# Creates 6 courses + admin@learnpath.com / password123
```

### 5. Start the server
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Open **http://localhost:3000** in your browser.

---

## API Reference

| Method | Endpoint                        | Auth     | Description               |
|--------|---------------------------------|----------|---------------------------|
| POST   | /api/auth/register              | Public   | Register new user         |
| POST   | /api/auth/login                 | Public   | Login, receive JWT        |
| GET    | /api/auth/me                    | Bearer   | Current user info         |
| GET    | /api/courses                    | Public   | List courses (+ search)   |
| GET    | /api/courses/:id                | Public   | Single course + lessons   |
| POST   | /api/courses                    | Instructor| Create course            |
| PUT    | /api/courses/:id                | Owner/Admin| Update course           |
| DELETE | /api/courses/:id                | Owner/Admin| Delete course           |
| POST   | /api/courses/:id/enroll         | Bearer   | Enrol in a course         |
| PUT    | /api/courses/:id/progress       | Bearer   | Update lesson progress    |
| GET    | /api/users/dashboard            | Bearer   | Dashboard stats           |
| PUT    | /api/users/profile              | Bearer   | Update profile            |
| PUT    | /api/users/password             | Bearer   | Change password           |
| GET    | /api/users                      | Admin    | List all users            |

---

## Features
- Secure JWT authentication (7-day tokens)
- Password hashing with bcryptjs (12 rounds)
- Role-based access: `learner` / `instructor` / `admin`
- Course enrollment and lesson progress tracking
- Daily streak tracking on login
- Responsive frontend — works on mobile, tablet, desktop
- Falls back to demo data if MongoDB is not connected
