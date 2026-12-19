# ApplyTrack

> **Track Your Applications. Organize Your Career.**

## 1. Project Overview

**ApplyTrack** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) job application management system that helps students and job seekers organize, track, and manage their job applications, interview schedules, follow-ups, and application progress from a centralized, authenticated dashboard.

### Problem It Solves

Job seekers often apply to multiple companies across different portals and struggle to track application statuses, upcoming interview dates, follow-ups, and company details. ApplyTrack solves this by providing one clean, centralized, and JWT-protected workspace for managing the entire job hunt.

---

## 2. Features & Functionality

- **JWT Authentication & Protected Routes:** Secure user registration and login using `bcryptjs` password hashing and `jsonwebtoken` (JWT) Bearer tokens. Every user can only view and manage their own job applications.
- **Career Dashboard:** Displays real-time summary cards for **Total Applications**, **Applied**, **Assessment**, **Interviews**, **Selected**, **Rejected**, and **Offers Received**, along with a **Recent Applications** table.
- **Full CRUD Application Management:** Add, view, edit, and delete job applications with company name, job title, location, job type (`Internship`, `Full-Time`, `Part-Time`, `Contract`), application date, job link, interview date, follow-up date, and notes.
- **8-Stage Status Tracking:** Color-coded status badges covering the complete hiring pipeline:
  1. `Applied`
  2. `Assessment`
  3. `Aptitude Round`
  4. `Technical Round`
  5. `HR / Interview`
  6. `Selected`
  7. `Rejected` _(can be selected at any stage)_
  8. `Offer Received`
- **Search & Filter:** Instantly search applications by company name, job title, or location, and filter by application status.
- **Validation & Error Handling:** Form validation on the frontend, Mongoose schema validation and centralized error middleware on the backend, and inline success/error alerts.

---

## 3. Technologies Used

- **Frontend:** React.js (Vite), Axios, CSS3
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **Development Tools & AI Assistant:** VS Code, Code0 (`frigga.code0`) VS Code Extension, Git & GitHub, Postman, npm

---

## 4. Application Architecture

USER (Browser)
|
v
REACT FRONTEND (Vite - localhost:5173)
| (Axios + JWT Bearer Token Interceptor)
v
EXPRESS.JS SERVER (localhost:5000)
|
+--> Auth Middleware (JWT Verification)
+--> API Routes (/api/auth, /api/applications, /api/health)
+--> Controllers (Validation & Business Logic)
v
MONGOOSE MODELS (User, Application)
|
v
MONGODB ATLAS (ApplyTrackDB)

### Key API Endpoints

| Method   | Endpoint                  | Description                                    | Access    |
| -------- | ------------------------- | ---------------------------------------------- | --------- |
| `GET`    | `/api/health`             | Backend server health check                    | Public    |
| `POST`   | `/api/auth/register`      | Register a new user account                    | Public    |
| `POST`   | `/api/auth/login`         | Login and receive JWT token                    | Public    |
| `GET`    | `/api/auth/me`            | Get currently logged-in user                   | Protected |
| `GET`    | `/api/applications/stats` | Get dashboard statistics                       | Protected |
| `GET`    | `/api/applications`       | Get all user applications (`?search=&status=`) | Protected |
| `GET`    | `/api/applications/:id`   | Get a single application by ID                 | Protected |
| `POST`   | `/api/applications`       | Create a new job application                   | Protected |
| `PUT`    | `/api/applications/:id`   | Update an existing application                 | Protected |
| `DELETE` | `/api/applications/:id`   | Delete an application                          | Protected |

---

## 5. Setup & Installation Instructions

### Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB Atlas account and cluster connection string
- Git

### Step 1: Clone the Repository

- `git clone [https://github.com/dhawaleprajakta12-hub/ApplyTrack.git](https://github.com/dhawaleprajakta12-hub/ApplyTrack.git)`
- `cd ApplyTrack`

### Step 2: Backend Setup

- `cd backend`
- `npm install`

Create a `.env` file inside the `backend/` folder and add:

- `MONGO_URI=your_mongodb_atlas_connection_string`
- `PORT=5000`
- `JWT_SECRET=your_jwt_secret_key`

### Step 3: Frontend Setup

Open a new terminal in the project root folder:

- `cd frontend`
- `npm install`

---

## 6. Instructions to Run the Application

Run both servers simultaneously in two separate terminals:

- **Terminal 1 - Backend (`http://localhost:5000`):** `cd backend` then `npm run dev`
- **Terminal 2 - Frontend (`http://localhost:5173`):** `cd frontend` then `npm run dev`

Open `http://localhost:5173` in your browser, create an account on the Sign Up screen, log in, and start tracking your job applications.

---

## 7. Screenshots

### Login / Register

![Login Page](./screenshots/login.png)

### Career Dashboard

![Dashboard](./screenshots/dashboard.png)

### All Applications (Search, Filter & Status Badges)

![Applications](./screenshots/application.png)

### Add / Edit Application Form

![Add Application](./screenshots/newApplication.png)

### Code0 (CodeZero) VS Code Extension Usage

![Code0 Chat and Tasks](./screenshots/code0/code0-chat-and-tasks.png)
![Code0 Git Tree](./screenshots/code0/code0-git-tree.png)

---

## 8. AI Development Experience (Code0)

I used the **Code0 VS Code Extension (`frigga.code0`)** directly inside VS Code during the development of ApplyTrack. It helped me plan the backend bootstrap cleanly, organize MVC-style folders (`models`, `controllers`, `routes`, `middleware`), verify route/middleware structure, and track repository history using the **Tasks** and **Git Tree** panels. Every AI-assisted change was reviewed, approved, and tested locally against MongoDB Atlas and the React frontend before pushing to GitHub.

---

## 9. Specific Tasks Completed with Code0

1. **Backend Bootstrap & Planning (`Tasks` panel):**
   - **How Code0 helped:** Generated a structured plan (`backend-bootstrap.md`) to create `config/db.js`, `middleware/errorMiddleware.js`, `routes/healthRoutes.js`, and `server.js` while keeping `.env` credentials untouched.
   - **Independent verification:** Reviewed each generated file, verified syntax with `node --check`, configured MongoDB Atlas IP access and `.env` locally, and ran `npm run dev` to confirm `MongoDB connected successfully.`.
   - **Outcome:** Clean, modular Express server running on port `5000` with centralized JSON error handling.

2. **Database Schema & CRUD Route Structuring:**
   - **How Code0 helped:** Assisted in separating Mongoose models, controllers, and Express routes cleanly for maintainability.
   - **Independent verification:** Verified `/api/applications/stats` is registered before `/:id` to prevent route conflicts and tested all CRUD operations (Create, Read, Update, Delete) with live data stored in MongoDB Atlas.
   - **Outcome:** Reliable RESTful APIs supporting search, status filtering, and real-time dashboard counts.

3. **JWT Authentication & User-Scoped Data:**
   - **How Code0 helped:** Assisted in checking middleware flow so all application endpoints remain protected and secrets stay out of version control.
   - **Independent verification:** Installed `bcryptjs` and `jsonwebtoken`, added `protect` middleware to `/api/applications`, tested register/login flows via the React UI, and confirmed unauthenticated requests return `401`.
   - **Outcome:** Private, JWT-protected job application workspace per user.

4. **Version Control & Commit Tracking (`Git Tree` panel):**
   - **How Code0 helped:** Used Code0's **Git Tree** view to inspect branches, uncommitted changes, and commit history (`Initial ApplyTrack backend setup` -> `Add backend bootstrap structure` -> `Add Application model, controller, and CRUD routes`).
   - **Independent verification:** Checked `git status` and `.gitignore` before pushing to confirm `node_modules/` and `.env` are excluded from the public repository.
   - **Outcome:** Clean, well-documented public GitHub repository history.

---

## Known Limitations

- Password reset ("Forgot Password") via email is not implemented yet.
- Currently configured for local development (`localhost:5000` and `localhost:5173`); production deployment requires updating the frontend API `baseURL` to the deployed backend URL.

## Author

**Prajakta Dhawale**
GitHub: [https://github.com/dhawaleprajakta12-hub/ApplyTrack](https://github.com/dhawaleprajakta12-hub/ApplyTrack)
