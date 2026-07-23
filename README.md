# Academia — Tuition Management ERP

A full-stack ERP system built for tuition institutes in India.
It manages students, teachers, batches, fees, payroll, attendance, leaves, and reviews.

---

## Table of Contents

1. What Is This Project?
2. Tech Stack
3. Project Structure Overview
4. Backend Deep Dive
5. Frontend Deep Dive
6. How to Run Locally
7. Environment Variables
8. API Endpoints Reference
9. User Roles
10. Data Flow (How a Request Travels)
11. Concepts for Beginners

---

## What Is This Project?

Imagine you run a coaching center. Every month you need to:
- Track which students attended which classes
- Calculate how much each teacher should be paid (based on hours taught)
- Send fee reminders to students
- Approve teacher leaves
- See if your center is making a profit

**Academia does all of this automatically.**

There are 3 types of users:

| Role    | Who                        | What They Can Do                                    |
|---------|----------------------------|-----------------------------------------------------|
| Owner   | Institute principal/director | See all dashboards, manage everyone, approve leaves |
| Teacher | Tutor                      | Log lectures, mark attendance, apply for leave      |
| Student | Enrolled learner           | See attendance, pay fees, rate teachers             |

---

## Tech Stack

### Backend (the brain that stores data)

| Tool                | What It Does                                              |
|---------------------|-----------------------------------------------------------|
| Node.js             | Runs JavaScript on the server                             |
| Express.js          | Creates the web API (the routes students/teachers call)   |
| TypeScript          | JavaScript with types - catches mistakes before they happen |
| MongoDB             | Database - stores all users, fees, attendance records     |
| Mongoose            | Makes it easy to talk to MongoDB from code                |
| bcryptjs            | Encrypts passwords so they are never stored in plain text |
| jsonwebtoken (JWT)  | Creates login tokens - like a digital ID card             |

### Frontend (the face users see)

| Tool          | What It Does                                        |
|---------------|-----------------------------------------------------|
| Next.js 14    | React framework with file-based routing             |
| React         | Builds the UI with reusable components              |
| TypeScript    | Type safety on the frontend too                     |
| Tailwind CSS  | Utility-first CSS - style with class names          |
| Shadcn/UI     | Pre-built beautiful components                      |
| Framer Motion | Smooth animations for the landing page              |
| Zustand       | Lightweight state management (stores the logged-in user) |
| Axios         | Makes HTTP requests to the backend                  |
| Recharts      | Beautiful charts for dashboards                     |
| Sonner        | Toast notifications (the success popups)            |

---

## Project Structure Overview

```
Academia/
|-- tuition-backend/        <- The server (Node.js + Express + MongoDB)
|   |-- src/
|       |-- config/         <- DB connection + environment setup
|       |-- controllers/    <- Business logic for each feature
|       |-- middleware/     <- Auth checks that run before routes
|       |-- models/         <- Database schemas (what data looks like)
|       |-- routes/         <- URL paths that users call
|       |-- services/       <- Complex calculations (payroll, profit)
|       |-- utils/          <- Helper functions
|       |-- server.ts       <- App entry point - starts everything
|       |-- seed.ts         <- Populates database with demo data
|
|-- tuition-frontend/       <- The website (Next.js + React)
    |-- app/                <- Pages (each folder = one URL)
    |   |-- landing/        <- Home page
    |   |-- login/          <- Login page
    |   |-- register/       <- Registration page (all 3 roles)
    |   |-- owner/          <- Owner-only pages
    |   |-- teacher/        <- Teacher-only pages
    |   |-- student/        <- Student-only pages
    |-- components/         <- Reusable UI pieces
    |-- hooks/              <- Custom React hooks
    |-- lib/                <- Utility functions
    |-- store/              <- Global state (Zustand)
    |-- types/              <- TypeScript type definitions
```

---

## Backend (tuition-backend/)

### src/server.ts - Entry Point

This is where everything starts. When you run `npm run dev`, Node.js executes this file.

What it does:
1. Creates the Express app
2. Sets up CORS (allows the frontend to call the backend)
3. Connects to MongoDB
4. Registers all the routes (URLs)
5. Adds a special public route: GET /api/public/batches (no login needed)
6. Starts listening on port 5000

Think of it like the reception desk of a hotel - everything goes through it first.

### src/seed.ts - Demo Data Seeder

Fills the database with sample data for testing.
Run it once: `npx ts-node src/seed.ts`

Creates: 1 Owner, 2 Teachers, 3 Students, 2 Batches, sample fees and lecture logs.

---

### Config Files

**src/config/db.ts**
Connects to MongoDB. Contains one function: connectDB() which reads the MongoDB URL from .env.
If the connection fails, the server stops immediately (nothing works without a database).

**src/config/env.ts**
Reads and validates environment variables. Instead of writing `process.env.JWT_SECRET`
everywhere (which could be undefined), this file reads all env vars once and exports them safely.
If any required env var is missing, the server throws an error on startup.

---

### Models (Database Schemas)

A model is a blueprint for how data is stored in MongoDB.
Like a form template - it defines what fields exist and their types.

**src/models/User.ts**
Represents every person in the system (Owner, Teacher, or Student).

| Field        | Type     | Description                                    |
|--------------|----------|------------------------------------------------|
| name         | String   | Full name                                      |
| email        | String   | Unique email address                           |
| passwordHash | String   | Encrypted password (NEVER stored as plain text)|
| role         | Enum     | OWNER, TEACHER, or STUDENT                     |
| designation  | String   | Job title (e.g., Principal, Math Teacher)      |
| hourlyRate   | Number   | Teachers only - how much per hour of lecture   |
| batchId      | ObjectId | Students only - which batch they are in        |
| isActive     | Boolean  | Soft delete - deactivated users stay in DB     |

**src/models/Batch.ts**
Represents a class/batch (e.g., Class 10 Mathematics Morning Batch).
Fields: name, standard (grade), subject, teacherId, totalCourseFee, timetable (array of days + times).

**src/models/Fee.ts**
Represents a fee record - how much a student owes.
Fields: studentId, batchId, month, amount, status (PENDING or PAID), paidAt.

**src/models/LectureLog.ts**
Records every lecture a teacher conducts.
Fields: teacherId, batchId, startTime, endTime, durationHours (auto-calculated), status.
Foundation for payroll: teacher pay = sum(durationHours x hourlyRate)

**src/models/Attendance.ts**
Records whether a student was present or absent for each lecture.
Fields: lectureId, studentId, present (Boolean), markedAt.

**src/models/Leave.ts**
A teacher leave application.
Fields: teacherId, date, reason, status (PENDING/APPROVED/REJECTED), approvedBy.

**src/models/Review.ts**
A student weekly rating for their teacher.
Fields: studentId, teacherId, weekLabel (e.g., 2026-07-W3), rating (1-5), comment.

---

### Routes

A route is a URL path. When the frontend calls GET /api/users,
Express finds the matching route and runs the corresponding code.

**src/routes/authRoutes.ts** - No authentication required

| Method | URL                  | What it does                                |
|--------|----------------------|---------------------------------------------|
| POST   | /api/auth/login      | Accepts email + password, returns JWT token |
| POST   | /api/auth/register   | Creates new account (Owner/Teacher/Student) |

**src/routes/userRoutes.ts** - Owner only

| Method | URL               | What it does                  |
|--------|-------------------|-------------------------------|
| POST   | /api/users/register | Owner creates a new user     |
| GET    | /api/users        | List all users                |
| GET    | /api/users/:id    | Get one user by ID            |
| PUT    | /api/users/:id    | Update user details           |
| DELETE | /api/users/:id    | Soft-delete (deactivate) user |

**src/routes/batchRoutes.ts**

| Method | URL                       | Who   | What it does               |
|--------|---------------------------|-------|----------------------------|
| POST   | /api/batches/create       | Owner | Create a new batch         |
| GET    | /api/batches              | All   | List all batches           |
| GET    | /api/batches/:id          | All   | Get batch + enrolled students |
| PUT    | /api/batches/:id          | Owner | Update batch info          |
| PUT    | /api/batches/:id/timetable| Owner | Update class schedule      |

**src/routes/feeRoutes.ts**

| Method | URL                | Who     | What it does               |
|--------|--------------------|---------|----------------------------|
| POST   | /api/fees/generate | Owner   | Generate monthly fees      |
| GET    | /api/fees          | Owner   | List all fees              |
| GET    | /api/fees/my       | Student | See own fee history        |
| PUT    | /api/fees/:id/pay  | Owner   | Mark a fee as paid         |

**src/routes/attendanceRoutes.ts**

| Method | URL                             | Who     | What it does               |
|--------|---------------------------------|---------|----------------------------|
| POST   | /api/lectures/start             | Teacher | Start a lecture session    |
| PUT    | /api/lectures/:id/end           | Teacher | End an active lecture      |
| POST   | /api/attendance/mark            | Teacher | Mark students present/absent|
| GET    | /api/attendance/report/:studentId | All   | Get attendance history     |

**src/routes/payrollRoutes.ts**

| Method | URL                         | Who          | What it does              |
|--------|-----------------------------|--------------|---------------------------|
| GET    | /api/payroll/teacher/:id    | Owner/Teacher| Payout for specific month |
| GET    | /api/payroll/summary        | Owner        | All teachers payroll      |

**src/routes/reviewRoutes.ts**

| Method | URL                          | Who     | What it does              |
|--------|------------------------------|---------|---------------------------|
| POST   | /api/reviews                 | Student | Submit weekly rating      |
| GET    | /api/reviews/teacher/:id     | Owner   | View reviews for teacher  |

**src/routes/leaveRoutes.ts**

| Method | URL                    | Who     | What it does              |
|--------|------------------------|---------|---------------------------|
| POST   | /api/leave/apply       | Teacher | Submit leave request      |
| GET    | /api/leave/my          | Teacher | Own leave history         |
| GET    | /api/leave             | Owner   | All leave requests        |
| PUT    | /api/leave/:id/approve | Owner   | Approve or reject leave   |

---

### Controllers

A controller is the actual code that runs when a route is hit.
Routes just map URLs to functions - controllers contain the functions.

**src/controllers/authController.ts**
- login: Finds user by email, checks password with bcrypt, creates JWT token.
- register: Validates role, hashes password, creates user, returns JWT immediately (auto-login).

**src/controllers/userController.ts**
CRUD operations for users. Only callable by an Owner (enforced by roleGuard middleware).

**src/controllers/batchController.ts**
Handles creating and fetching batches.
getBatchById also fetches all students enrolled in that batch.

**src/controllers/feeController.ts**
- generateFees: Creates a fee record for every student in a batch for a given month.
- payFee: Marks a specific fee record as PAID with a timestamp.
- getMyFees: Students fetch their own fee history (filtered by their userId).

**src/controllers/attendanceController.ts**
- startLecture: Creates a LectureLog with startTime = now, status = ACTIVE.
- endLecture: Sets endTime = now, calculates durationHours, sets status = ENDED.
- markAttendance: Creates one Attendance record per student (present or absent).
- getAttendanceReport: Returns a student attendance grouped by batch.

**src/controllers/payrollController.ts**
Calls payrollService to sum all lecture hours for a teacher in a given month.
Returns: total hours, hourly rate, and calculated payout amount.

**src/controllers/reviewController.ts**
- submitReview: Students submit a 1-5 star rating for their teacher.
- getTeacherReviews: Returns all reviews for a teacher with calculated average rating.

**src/controllers/leaveController.ts**
- applyLeave: Teacher submits a leave request (date + reason).
- approveLeave: Owner updates status to APPROVED or REJECTED.
- getAllLeaves: Owner sees all requests; Teacher sees only their own.

---

### Middleware

Middleware is code that runs BEFORE the route handler.
Like a security guard at a club - it checks your ID before letting you in.

**src/middleware/authMiddleware.ts**
authenticate - Reads the "Authorization: Bearer <token>" header, verifies the JWT,
and attaches the user info to req.user.
If there is no valid token -> returns 401 Unauthorized. No exceptions.

**src/middleware/roleGuard.ts**
requireRole(...roles) - Checks that the logged-in user has one of the allowed roles.
Example: requireRole('OWNER') blocks Teachers and Students from that route.

The two middlewares work together:
  First: authenticate (who are you?)
  Then: roleGuard (are you allowed here?)

**src/middleware/errorHandler.ts**
Global error catcher. If any controller throws an unexpected error,
this catches it and sends a clean 500 Internal Server Error response.
Prevents the server from crashing.

---

### Services

A service contains pure business logic - no HTTP request or response objects.
Controllers call services when the calculation is complex enough to deserve its own file.

**src/services/payrollService.ts**
Calculates teacher payout for a month:
  payout = sum(lecture.durationHours) x teacher.hourlyRate
Queries LectureLog for a teacher in the given month, sums hours, multiplies by rate.

**src/services/feeSplitService.ts**
Handles fee splitting logic for multiple payment tranches (monthly, quarterly, etc.).

**src/services/profitCalcService.ts**
Calculates institute profit for a given month:
  profit = totalFeesCollected - totalTeacherPayroll
Queries all PAID fees and all teacher payrolls for the month.

---

### Utils

**src/utils/apiResponse.ts**
Two tiny helper functions:
- sendSuccess(res, data, message) - sends a 200 OK response
- sendError(res, message, statusCode) - sends an error response
Ensures every API response has the same shape:
  { "success": true, "data": {}, "message": "OK" }
The frontend can always check response.success to know if it worked.

**src/utils/dateUtils.ts**
- getWeekLabel(date) returns "2026-07-W3" (used as unique key for weekly reviews)
- getMonthRange(year, month) returns { start: Date, end: Date } for filtering by month

---

## Frontend (tuition-frontend/)

How Next.js routing works: Every folder/page.tsx file becomes a URL.
  app/login/page.tsx             -> http://localhost:3000/login
  app/owner/dashboard/page.tsx   -> http://localhost:3000/owner/dashboard
  app/owner/batches/page.tsx     -> http://localhost:3000/owner/batches

### Root App Files

**app/layout.tsx - Root Layout**
Wraps every single page in the app.
Sets the HTML <head> with page title and meta description,
imports the Inter font, applies the dark theme class,
and renders the Toaster (notification popups) globally.
Think of it like a picture frame - every page goes inside this frame.

**app/icon.tsx - Dynamic Favicon (32x32)**
Uses Next.js ImageResponse API to generate the browser tab favicon programmatically.
Renders a violet-to-indigo gradient rounded square with a white graduation cap icon.
Automatically discovered by Next.js App Router - no manual configuration needed.

**app/apple-icon.tsx - Apple Touch Icon (180x180)**
Same design as the favicon but 180x180 pixels.
Used when users save the site to their iPhone or iPad home screen.

**app/page.tsx - Root Redirect**
Not a real visible page - just logic to redirect:
- If NOT logged in -> redirect to /landing
- If logged in as Owner -> redirect to /owner/dashboard
- If logged in as Teacher -> redirect to /teacher/dashboard
- If logged in as Student -> redirect to /student/dashboard
Shows an animated spinner while figuring out where to send the user.

**app/globals.css - Global Styles**
Sets up Tailwind CSS base styles.
Defines CSS custom properties (colors, border radii) used by Shadcn UI components.
Dark mode is the default for the entire app.

---

### Public Pages

**app/landing/page.tsx - Landing Page (/landing)**
The public home page. First thing unauthenticated users see. Very visual and animated.

Sections in this page:
| Section      | What it renders                                              |
|--------------|--------------------------------------------------------------|
| Navbar       | Fixed top bar with Register dropdown + Login dropdown        |
| ParticleField| Canvas-based animated network of connected floating dots     |
| Hero         | Big headline, typewriter animation, 2 CTA buttons           |
| Features     | 6 feature cards with icons and hover glow effects           |
| How It Works | 3-step alternating layout with icons                        |
| Stats        | 4 animated counters (500+ institutes, 12k+ students, etc.)  |
| Testimonials | 3 quote cards with star ratings                             |
| CTA          | Final "Register Your Institute" call-to-action section      |
| Footer       | Logo and navigation links                                   |

The Navbar has two hover dropdowns:
- Register button -> shows Owner Register / Teacher Register / Student Register
- Login button -> shows Owner Login / Teacher Login / Student Login

Special animations used:
- ParticleField: canvas with dots that connect when close to each other
- Typewriter: cycles through: Classes -> Teachers -> Payments -> Institute
- FloatingOrb: animated gradient blobs drifting in the background
- FadeIn: each section fades up when scrolled into view (Framer Motion)
- Counter: numbers count up from 0 when the stats section appears on screen
- Scroll progress bar at the top of the page

**app/login/page.tsx - Login Page**
Role-aware login with 3 tabs at the top of the card.

| Tab     | Color  | Demo Email            | Demo Password |
|---------|--------|-----------------------|---------------|
| Owner   | Violet | owner@academia.com    | owner123      |
| Teacher | Blue   | priya@academia.com    | teacher123    |
| Student | Green  | aarav@academia.com    | student123    |

Each tab has its own gradient color theme, icon, and an auto-fill button
that fills in the demo credentials with one click.
URL parameter ?role=teacher pre-selects the Teacher tab automatically.
On successful login -> redirects to the matching dashboard.
Wrapped in <Suspense> because it reads URL search params (Next.js requirement).

**app/register/page.tsx - Register Page**
Role-aware registration. 3 tabs at the top: Owner / Teacher / Student.
URL parameter ?role=student pre-selects the Student tab.

Left panel shows:
- Role icon + title
- List of perks for that role
- "Already have an account?" link to the login page

Right panel shows the form with fields unique to each role:

| Tab     | Form Fields                                      |
|---------|--------------------------------------------------|
| Owner   | Name, Email, Designation, Password, Confirm      |
| Teacher | Name, Email, Designation, Hourly Rate, Password  |
| Student | Name, Email, Batch Picker, Password, Confirm     |

The Student batch picker:
- Fetches batches from GET /api/public/batches (no auth required)
- Shows each batch as a card with name, class, subject, and fee
- Student taps a card to select it (highlighted in green when selected)

After successful registration -> auto-logs in -> redirects to the role dashboard.

---

### Owner Pages (app/owner/)

**app/owner/layout.tsx**
Wraps all owner pages with the Sidebar navigation.
Auth guard: if the logged-in user is not an OWNER, immediately redirect to /login.

**app/owner/dashboard/page.tsx**
Main owner dashboard overview. Shows:
- 4 stat cards: Total Students, Active Teachers, Monthly Fees Collected, Net Profit
- Revenue vs Payroll bar chart (last 6 months) using Recharts
- Month selector to view historical data for any previous month

**app/owner/users/page.tsx**
User management panel. Owner can:
- Search users by name or email (search input)
- Filter by role: All / Owner / Teacher / Student
- See each user: name, email, designation, batch (for students), active status
- Add new users via a modal dialog form
- Deactivate (soft delete) users

**app/owner/batches/page.tsx**
Batch management. Owner can:
- Create new batches: name, standard (grade), subject, assigned teacher, fee, timetable
- See each batch as a card with enrolled student count
- Edit timetable (add/remove class schedule slots)

**app/owner/fees/page.tsx**
Fee management. Owner can:
- Generate fees for a batch + month (creates one fee record per enrolled student)
- Filter the fee list by student name, batch, or status (PENDING/PAID)
- Mark individual fees as paid with one click (records payment timestamp)

**app/owner/payroll/page.tsx**
Payroll dashboard. Owner can:
- Select a month to view payroll for that period
- See a table of all teachers: name, designation, total hours, hourly rate, total payout
- The totals are calculated by querying LectureLog records for that month

**app/owner/leave/page.tsx**
Leave approval center. Shows:
- Pending requests: teacher name, date, reason, Approve button, Reject button
- Past decisions: history of all approved and rejected leaves with decision dates

---

### Teacher Pages (app/teacher/)

**app/teacher/layout.tsx**
Wraps teacher pages with Sidebar and auth guard for TEACHER role.

**app/teacher/dashboard/page.tsx**
Teacher personal dashboard:
- This month payout (hours x hourly rate = total)
- Total lectures conducted this month
- Weekly hours bar chart showing daily lecture hours
- Leave request status overview (pending, approved, rejected counts)

**app/teacher/lecture/page.tsx**
The most important teacher page. Workflow:
1. Teacher selects a batch from a dropdown
2. Clicks "Start Lecture" -> LectureLog created with startTime = now
3. During the lecture, attendance list appears with all enrolled students
4. Teacher checks checkboxes for present students
5. Clicks "End Lecture" -> endTime recorded, duration calculated
6. Clicks "Submit Attendance" -> one Attendance record saved per student
7. Past lectures table shows previous session history with durations

**app/teacher/leave/page.tsx**
Leave management for the teacher:
- Submit leave: date picker + reason text area
- Leave history: table showing date, reason, status badge (PENDING/APPROVED/REJECTED)

---

### Student Pages (app/student/)

**app/student/layout.tsx**
Sidebar + auth guard for STUDENT role.

**app/student/dashboard/page.tsx**
Student personal dashboard:
- Overall attendance percentage (present days / total lecture days)
- Total fee amount currently pending (unpaid fees)
- Monthly attendance chart (bar chart)
- Timetable for their enrolled batch (upcoming class schedule)

**app/student/fees/page.tsx**
Student fee history:
- List of all fee records (each month the batch fee was generated)
- Each row: month, amount, status badge (PAID in green / PENDING in amber)
- For paid fees: shows the date payment was recorded

**app/student/review/page.tsx**
Teacher rating system:
- Star rating widget (1-5 stars, click to select)
- Optional text comment field
- Submit button -> calls POST /api/reviews
- Can only submit once per week (backend checks weekLabel for duplicates)
- Shows their own past reviews in a list below the form

---

### Components (components/)

**components/shared/Sidebar.tsx**
The navigation sidebar shared across all 3 portals (Owner, Teacher, Student).

Navigation links shown per role:
  OWNER:   Dashboard, Users, Batches, Fees, Payroll, Leave Approvals
  TEACHER: Dashboard, Lecture Log, Leave
  STUDENT: Dashboard, My Fees, Rate Teacher

Other features:
- Reads logged-in user name and role from authStore (Zustand)
- Highlights the currently active page link
- Logout button clears the auth store and localStorage, redirects to /landing
- On mobile: collapses to take less space

**components/ui/ - Shadcn UI Components**
These are pre-built, beautifully styled React components.
They come from the shadcn/ui library (built on Radix UI primitives).
You do not need to write CSS for these - just import and use.

| Component    | What it renders                                          |
|--------------|----------------------------------------------------------|
| button.tsx   | A styled button (variants: default, outline, ghost)      |
| input.tsx    | A styled text input field                                |
| label.tsx    | A styled form label                                      |
| card.tsx     | A container card (CardHeader, CardContent, CardFooter)   |
| badge.tsx    | Small colored label (PAID, PENDING, APPROVED, etc.)      |
| dialog.tsx   | A modal popup window (can contain any content)           |
| select.tsx   | A dropdown select component                              |
| table.tsx    | Data table (TableHead, TableRow, TableCell, etc.)        |
| skeleton.tsx | Gray animated placeholder while data is loading          |
| sonner.tsx   | Wrapper for the Sonner toast notification library        |
| textarea.tsx | Multi-line text input (for leave reasons, comments)      |

---

### Hooks (hooks/)

A hook is a special React function whose name starts with "use".
It lets you tap into React features (state, side-effects) from any component.
Custom hooks are reusable pieces of logic you extract to avoid code repetition.

**hooks/useFetch.ts**
The most-used hook in the entire frontend. Used on almost every page.

How to use it:
  const { data, loading, error, refetch } = useFetch<User[]>('/users');

What it returns:
- data: the actual data from the API (or null while loading)
- loading: true while the request is in progress
- error: error message if the request failed
- refetch: call this function to reload the data

Without this hook you would write the same fetch + loading + error handling
code over and over again on every page. This hook does it once, reusably.

**hooks/useAuth.ts**
Reads the auth store to check if the user is logged in.
If not authenticated -> redirects to /login.
Used inside layout.tsx files to protect all the portal routes.

---

### Lib (lib/)

**lib/axiosInstance.ts**
A pre-configured Axios instance. ALL API calls in the app go through this single object.

Why configure Axios once instead of using fetch everywhere?
1. Sets the baseURL automatically (reads NEXT_PUBLIC_API_URL from .env.local)
2. Request interceptor: reads the JWT from authStore and adds it to every request header
   Authorization: Bearer eyJhbGci... (you never add this manually in any component)
3. Response interceptor: if the server returns 401 Unauthorized (token expired/invalid),
   it automatically clears the auth store and redirects the user to /login

Think of axiosInstance as the middleman between your React components and the server.

**lib/dateUtils.ts**
Frontend date helper functions:
- formatDate(date) -> "24 July 2026" (formatted for Indian users)
- getWeekLabel(date) -> "2026-07-W4" (unique identifier for the current week,
  used as the key to prevent duplicate weekly reviews)

**lib/utils.ts**
Contains one function: cn()
It merges Tailwind CSS class names together correctly.
Example: cn("text-red-500", isActive && "text-green-500") -> "text-green-500"
Used internally by all Shadcn components to handle conditional classes.

---

### Store (store/)

**store/authStore.ts**
Global authentication state using Zustand.

What Zustand is: A tiny global state manager. Think of it as a global variable
that any React component anywhere in the app can read or update.
Without it you would have to pass user data as props through every component (prop drilling).

What it stores:
  user           - the logged-in user { id, name, email, role, designation }
  token          - the JWT string (e.g., "eyJhbGci...")
  isAuthenticated - boolean (true if logged in)

Actions available:
  login(user, token)   - Saves user + token to Zustand state AND to localStorage
  logout()             - Clears Zustand state AND localStorage, redirects to /landing
  hydrateFromStorage() - Called once on app startup, reads localStorage to restore session

Why localStorage? So you stay logged in when you refresh the page or open a new tab.
Without localStorage, every page refresh would log you out.

---

### Types (types/)

TypeScript types define the shape of your data objects.
They are like contracts: if you declare a user has "name: string",
TypeScript will catch typos like "user.nme" at compile time, not at runtime.

**types/user.ts**
Defines AuthUser interface (the logged-in user stored in Zustand):
  id, name, email, role ('OWNER' | 'TEACHER' | 'STUDENT'), designation (optional)

**types/batch.ts**
Defines Batch interface used across owner and teacher pages:
  _id, name, standard, subject, teacherId, totalCourseFee, timetable (array of slots)
Also defines TimetableSlot: { day, startTime, endTime }

**types/fee.ts**
Defines Fee interface used in fee management pages:
  _id, studentId (with name), batchId (with name), month, amount, status, paidAt

---

## How to Run Locally

### Prerequisites
- Node.js v18 or higher
- MongoDB installed locally OR a free MongoDB Atlas cluster
- npm (comes with Node.js)

### Step 1: Clone the project
```
git clone <your-repo-url>
cd Academia
```

### Step 2: Set up the Backend

```
cd tuition-backend
npm install

# Create a .env file with these values:
# MONGODB_URI=mongodb://localhost:27017/academia
# JWT_SECRET=any_long_random_string_here
# PORT=5000
# NODE_ENV=development
# FRONTEND_URL=http://localhost:3000

# Optional: seed the database with demo data
npx ts-node src/seed.ts

# Start the backend development server
npm run dev
# Server starts at http://localhost:5000
```

### Step 3: Set up the Frontend

```
cd tuition-frontend
npm install

# Create a .env.local file with:
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start the frontend development server
npm run dev
# Frontend starts at http://localhost:3000
```

### Step 4: Open in Browser

Navigate to http://localhost:3000
You will be redirected to the landing page.

Demo Login Credentials (available after seeding):

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Owner   | owner@academia.com     | owner123    |
| Teacher | priya@academia.com     | teacher123  |
| Student | aarav@academia.com     | student123  |

---

## Environment Variables

### Backend (tuition-backend/.env)

```
# MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/academia

# Secret key for signing JWT tokens
# Make this long and random! Never share it.
JWT_SECRET=your_super_secret_key_here_at_least_32_chars

# Port the backend server runs on
PORT=5000

# Environment mode (development or production)
NODE_ENV=development

# URL of the frontend (used for CORS configuration)
FRONTEND_URL=http://localhost:3000
```

### Frontend (tuition-frontend/.env.local)

```
# Full URL to the backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

IMPORTANT: Never commit .env or .env.local files to Git!
They contain secret keys. Both .gitignore files already exclude them.

---

## API Endpoints Reference

### Public (No Authentication Required)
```
POST /api/auth/login              Login with email + password, returns JWT
POST /api/auth/register           Self-register as Owner, Teacher, or Student
GET  /api/public/batches          List all batches (used by student register form)
GET  /api/health                  Server health check { status: "ok" }
```

### Authenticated - Owner Only
```
POST   /api/users/register          Create a new user account
GET    /api/users                   List all users (filter: ?role=TEACHER)
GET    /api/users/:id               Get one user by ID
PUT    /api/users/:id               Update user details
DELETE /api/users/:id               Deactivate (soft-delete) a user

POST   /api/batches/create          Create a new batch
PUT    /api/batches/:id             Update batch details
PUT    /api/batches/:id/timetable   Update timetable for a batch

POST   /api/fees/generate           Generate monthly fees for a batch
GET    /api/fees                    List all fee records
PUT    /api/fees/:id/pay            Mark a fee as paid

GET    /api/payroll/summary         All teachers payroll for a month
GET    /api/reviews/teacher/:id     All reviews for a specific teacher

GET    /api/leave                   All leave requests (all teachers)
PUT    /api/leave/:id/approve       Approve or reject a leave request
```

### Authenticated - Teacher Only
```
POST /api/lectures/start            Start a new lecture session
PUT  /api/lectures/:id/end          End an active lecture
POST /api/attendance/mark           Mark attendance for all students in a lecture
GET  /api/payroll/teacher/:id       Get own payroll for a month
POST /api/leave/apply               Submit a leave request
GET  /api/leave/my                  View own leave history
```

### Authenticated - Student Only
```
GET  /api/fees/my                   View own fee history
GET  /api/attendance/report/:id     View own attendance report
POST /api/reviews                   Submit a weekly teacher rating
```

### Authenticated - All Roles
```
GET  /api/batches                   List all batches
GET  /api/batches/:id               Get batch details + enrolled students
GET  /api/attendance/report/:id     Get a student attendance report
```

---

## User Roles

### How the Authentication System Works

```
Step 1: User submits login form (email + password)
        |
        v
Step 2: Backend finds user by email, verifies password with bcrypt.compare()
        |
        v
Step 3: Backend creates a JWT: jwt.sign({ userId, role, email }, JWT_SECRET)
        JWT is valid for 7 days
        |
        v
Step 4: JWT returned to frontend, stored in Zustand + localStorage
        |
        v
Step 5: User navigates to any protected page
        Every Axios request automatically adds:
        Header: Authorization: Bearer eyJhbGci...
        (The axiosInstance request interceptor does this automatically)
        |
        v
Step 6: Express receives the request
        authMiddleware runs: jwt.verify(token, JWT_SECRET) -> req.user = { userId, role }
        |
        v
Step 7: roleGuard runs: checks req.user.role is in the allowed roles list
        If yes -> controller function runs
        If no  -> returns 403 Forbidden
```

### Frontend Route Protection

The layout.tsx files for each portal contain an auth guard:
- app/owner/layout.tsx:   if user.role !== 'OWNER' -> redirect to /login?role=owner
- app/teacher/layout.tsx: if user.role !== 'TEACHER' -> redirect to /login?role=teacher
- app/student/layout.tsx: if user.role !== 'STUDENT' -> redirect to /login?role=student

So even if a student types http://localhost:3000/owner/dashboard in their browser,
they will be instantly redirected to the login page.

---

## Data Flow: How a Request Travels

Example: A teacher clicks "End Lecture" on the lecture page.

```
1. Teacher clicks the "End Lecture" button on the page
   |
   v
2. The React onClick handler fires:
   axiosInstance.put('/lectures/abc123/end')
   |
   v
3. axiosInstance request interceptor fires automatically:
   Reads token from authStore
   Adds header: "Authorization: Bearer eyJhbGci..."
   |
   v
4. HTTP PUT request sent to:
   http://localhost:5000/api/lectures/abc123/end
   |
   v
5. Express router matches the URL to the route handler
   |
   v
6. authMiddleware runs:
   - Reads the Authorization header
   - Decodes the JWT: { userId: "123", role: "TEACHER" }
   - Sets req.user = { userId: "123", role: "TEACHER" }
   |
   v
7. requireRole("TEACHER") middleware runs:
   - Checks req.user.role === "TEACHER"
   - Match! Allowed to continue.
   |
   v
8. attendanceController.endLecture() function runs:
   - Finds LectureLog where _id = "abc123"
   - Sets endTime = new Date()
   - Calculates: durationHours = (endTime - startTime) / 3600000
   - Saves the updated document to MongoDB
   - Calls sendSuccess(res, updatedLecture, "Lecture ended")
   |
   v
9. HTTP Response sent back:
   { "success": true, "data": { ...lectureData }, "message": "Lecture ended" }
   |
   v
10. axiosInstance receives the response, returns it to the component
    |
    v
11. React component updates its state
    UI re-renders showing "Lecture Ended" status badge
    |
    v
12. Sonner toast appears in the top-right corner:
    "Lecture ended successfully!"
```

---

## Concepts for Beginners

### What is a JWT (JSON Web Token)?
A JWT is like a digital wristband at a concert.
- Buying a ticket (logging in) = you get a wristband (JWT token)
- Showing the wristband at each ride (API call) = you prove who you are
- The wristband has info on it (your name, role) = the JWT payload
- The venue can read the wristband without calling the box office = stateless auth
- The wristband expires after 7 days = token expiry

### What is an API?
API = Application Programming Interface.
Think of it like a waiter at a restaurant:
- You (frontend React app) are the customer
- The waiter (API) takes your order (request)
- The kitchen (backend + database) prepares the food (processes data)
- The waiter brings back the food (response)
You never go into the kitchen yourself - you only talk to the waiter.

### What is MongoDB?
A database, but unlike Excel (rows and columns), it stores JSON-like documents.
- Collection = like an Excel sheet (example: "users", "fees")
- Document = like one row (example: one specific user record)
But unlike Excel, documents can have nested objects and arrays inside them.

### What is TypeScript?
JavaScript with type annotations added.
Instead of: let age = 5
You write: let age: number = 5
If you then write: age = "hello" -> TypeScript shows a red error before the code runs.
It is like spell-check but for data types. Catches bugs at development time, not in production.

### What is Tailwind CSS?
Instead of writing a separate .css file:
  .myDiv { color: white; background-color: blue; padding: 16px; }

You add class names directly to the HTML element:
  <div className="text-white bg-blue-500 p-4">

Faster to write. Styles live right next to the component that uses them.
No need to think of CSS class names.

### What is Zustand?
A tiny state management library for React.
Problem: if user.name is needed in 20 different components, you would normally pass it
as a prop through every component in between (called prop drilling - very annoying).
Solution: Store user.name in Zustand. Any component can read it directly without props.

### What is useEffect?
A React hook that runs code after a component first appears on screen.
Most common use: loading data when a page opens.

  useEffect(() => {
    // This runs after the component appears
    fetch('/api/data').then(response => setData(response))
  }, []); // Empty array = run only once

### What is a soft delete?
Instead of permanently deleting a database record (risky - cannot undo!),
you just set a flag: isActive = false
The user disappears from the UI but their data is still in the database.
If you ever need to restore the account, you just set isActive = true again.

### What is CORS?
Cross-Origin Resource Sharing.
Browsers block JavaScript from making requests to a different domain/port by default.
Since frontend (localhost:3000) calls the backend (localhost:5000) - different ports = different origins.
The backend must explicitly say "I allow requests from localhost:3000" by setting CORS headers.
This is configured in server.ts using the cors() middleware.

### What is a "middleware stack"?
When a request comes in, it passes through a series of middleware functions one by one.
Each middleware can:
- Do something (like log the request, check auth, validate data)
- Pass the request to the next middleware (by calling next())
- Or stop and send a response (like returning 401 Unauthorized)

The order in server.ts matters: CORS -> JSON parsing -> Routes -> Error handler

---

## File Count Summary

| Area                  | Count | Files                                                    |
|-----------------------|-------|----------------------------------------------------------|
| Backend models        | 7     | User, Batch, Fee, Leave, LectureLog, Review, Attendance  |
| Backend controllers   | 8     | auth, user, batch, fee, attendance, payroll, review, leave|
| Backend routes        | 8     | (same as controllers, one route file per feature)        |
| Backend middleware    | 3     | authMiddleware, roleGuard, errorHandler                  |
| Backend services      | 3     | payrollService, feeSplitService, profitCalcService       |
| Backend utils         | 2     | apiResponse, dateUtils                                   |
| Backend config        | 2     | db, env                                                  |
| Frontend pages        | 13    | landing, login, register, 6 owner, 3 teacher, 3 student  |
| Frontend layouts      | 4     | root, owner, teacher, student                            |
| Frontend components   | 12    | 1 Sidebar + 11 Shadcn UI components                      |
| Frontend hooks        | 2     | useFetch, useAuth                                        |
| Frontend lib          | 3     | axiosInstance, dateUtils, utils                          |
| Frontend types        | 3     | user, batch, fee                                         |
| Frontend store        | 1     | authStore (Zustand global state)                         |

---

Built with love for Indian tuition institutes.
Simple. Fast. Practical.
