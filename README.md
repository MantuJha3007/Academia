# Academia — Multi-Tenant Tuition Management ERP

A full-stack ERP system built for tuition institutes in India.  
Manage organizations, batches, students, teachers, fees, payroll, attendance, leaves, and reviews — all in one place.

> **Built with:** Express 5 · Mongoose 9 · TypeScript 7 · Next.js 16 · React 19 · Zustand 5 · MongoDB Atlas

---

## Table of Contents

1. [What Is This Project?](#what-is-this-project)
2. [Architecture Overview](#architecture-overview)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Database Models](#database-models)
6. [Authentication System](#authentication-system)
7. [API Endpoints Reference](#api-endpoints-reference)
8. [Frontend Routes](#frontend-routes)
9. [How to Run Locally](#how-to-run-locally)
10. [Environment Variables](#environment-variables)
11. [Google Cloud Setup](#google-cloud-setup)
12. [Demo Accounts](#demo-accounts)
13. [Key Concepts for New Contributors](#key-concepts-for-new-contributors)
14. [File Count Summary](#file-count-summary)

---

## What Is This Project?

Academia is a **multi-tenant coaching ERP**. A single deployment can serve many independent tuition institutes (organizations), each with their own batches, teachers, and students.

**Key use-cases:**
- An institute owner creates an organization, adds batches, and invites teachers and students via invite codes
- Teachers log lectures and mark attendance
- Students track their attendance, pay fees, and rate their teachers weekly
- Owners approve leaves, review payroll, and monitor profit dashboards

**What makes it different from a simple role-based app:**

| Concept | Detail |
|---|---|
| No fixed global roles | A user has no "OWNER / TEACHER / STUDENT" column in their profile |
| Context-based permissions | Roles are stored per-batch via the `Enrollment` model (`role: TEACHER \| STUDENT`) |
| Organization ownership | A user is an owner of an org if `Organization.ownerId === user._id` |
| Multi-org support | One user can own multiple orgs, teach in some batches, and study in others simultaneously |
| Invite-code enrollment | Batches have a unique invite code; users request to join and owners approve/reject |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                          FRONTEND                               │
│  Next.js 16 (App Router)  ·  React 19  ·  Zustand 5           │
│                                                                 │
│  Auth Store (in-memory access token + refresh via httpOnly      │
│  cookie) → axiosInstance (Bearer injection + 401 retry) →      │
│  API calls to backend                                           │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP (port 3000 → 5000)
┌──────────────────────────▼──────────────────────────────────────┐
│                           BACKEND                               │
│  Express 5  ·  TypeScript 7  ·  Mongoose 9                     │
│                                                                 │
│  authMiddleware → orgGuard → controller → service → MongoDB    │
│                                                                 │
│  Token strategy:                                                │
│    Access token  — 15 min, in-memory on client                 │
│    Refresh token — 7 days, httpOnly cookie, rotated on use      │
│    Sessions tracked in DB (Session model) for logout-all        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────┐
│                        MongoDB Atlas                            │
│  Collections: User, Organization, Batch, Enrollment,           │
│  EnrollmentRequest, Session, Otp, Fee, LectureLog,             │
│  Attendance, Leave, Review                                      │
└─────────────────────────────────────────────────────────────────┘
```

**Auth flow — two paths:**

```
Email + Password                    Google OAuth
     │                                   │
 POST /register                   GET /auth/google
 → 6-digit OTP sent via Gmail     → Google consent screen
 POST /verify-email               GET /auth/google/callback
 → account activated              → user upserted, session created
     │                                   │
     └─────────── POST /login ───────────┘
                      │
              { accessToken }  (in response body)
              refreshToken     (httpOnly cookie, 7d, rotated)
                      │
              Client stores accessToken in Zustand (in-memory only)
              axiosInstance injects it as Bearer on every request
              On 401 → calls POST /refresh-token → gets new pair
```

---

## Tech Stack

### Backend

| Package | Version | Purpose |
|---|---|---|
| Node.js | v18+ | JavaScript runtime |
| Express | ^5.2 | HTTP framework |
| TypeScript | ^7.0 | Type safety |
| Mongoose | ^9.8 | MongoDB ODM |
| bcryptjs | ^3.0 | Password hashing |
| jsonwebtoken | ^9.0 | JWT creation & verification |
| googleapis | ^190 | Gmail API for OTP emails + Google OAuth |
| zod | ^4.4 | Request validation schemas |
| cookie-parser | ^1.4 | Parse httpOnly refresh token cookies |
| tsx | ^4.23 | TypeScript runner for dev |

### Frontend

| Package | Version | Purpose |
|---|---|---|
| Next.js | 16.2.11 | React framework (App Router + Turbopack) |
| React | 19.2 | UI library |
| Zustand | ^5.0 | Global state (auth store) |
| Axios | ^1.18 | HTTP client with interceptors |
| Recharts | ^3.10 | Dashboard charts |
| shadcn/ui | ^4.14 | Pre-built UI components (via @base-ui/react) |
| Framer Motion | ^12.42 | Landing page animations |
| Sonner | ^2.0 | Toast notifications |
| Tailwind CSS | ^4 | Utility-first styling |
| lucide-react | ^1.25 | Icon set |

---

## Project Structure

```
Academia/
├── tuition-backend/
│   └── src/
│       ├── config/
│       │   ├── db.ts              # MongoDB connection (connectDB)
│       │   └── env.ts             # Typed env vars with startup validation
│       ├── controllers/
│       │   ├── authController.ts        # register, verify-email, login, Google OAuth, me
│       │   ├── organizationController.ts# CRUD + dashboard + members
│       │   ├── enrollmentController.ts  # request, approve, reject, direct enroll
│       │   ├── batchController.ts       # create, get, timetable, invite-code
│       │   ├── userController.ts        # get, update, delete (org-scoped)
│       │   ├── attendanceController.ts  # start/end lecture, mark attendance, report
│       │   ├── feeController.ts         # generate fees, pay, profit dashboard
│       │   ├── payrollController.ts     # per-teacher and all-teachers payroll
│       │   ├── reviewController.ts      # submit + get teacher reviews
│       │   └── leaveController.ts       # apply, approve, get
│       ├── middleware/
│       │   ├── authMiddleware.ts  # Reads Session model, attaches req.user
│       │   ├── orgGuard.ts        # requireOrgOwner / requireOrgMemberOrOwner
│       │   └── errorHandler.ts    # Global 500 catcher
│       ├── models/
│       │   ├── User.ts            # No role field — context-based roles via Enrollment
│       │   ├── Organization.ts    # ownerId, name, description, isActive
│       │   ├── Batch.ts           # organizationId, inviteCode, inviteCodeActive
│       │   ├── Enrollment.ts      # userId, batchId, role (TEACHER|STUDENT), status
│       │   ├── EnrollmentRequest.ts # pending join requests with invite code
│       │   ├── Session.ts         # refresh token store for rotation + logout-all
│       │   ├── Otp.ts             # 6-digit codes with expiry for email verification
│       │   ├── Fee.ts             # student fees per batch per month
│       │   ├── LectureLog.ts      # start/end time, duration, teacher + batch
│       │   ├── Attendance.ts      # per-lecture per-student present/absent
│       │   ├── Leave.ts           # teacher leave requests
│       │   └── Review.ts          # weekly student→teacher ratings (1-5)
│       ├── routes/
│       │   ├── authRoutes.ts      # mounted at /api/auth
│       │   ├── organizationRoutes.ts # mounted at /api/orgs
│       │   ├── enrollmentRoutes.ts   # mounted at /api/enroll
│       │   ├── batchRoutes.ts        # mounted at /api/batches
│       │   ├── userRoutes.ts         # mounted at /api/users
│       │   ├── feeRoutes.ts          # mounted at /api/fees
│       │   ├── attendanceRoutes.ts   # mounted at /api (→ /lectures/* and /attendance/*)
│       │   ├── payrollRoutes.ts      # mounted at /api/payroll
│       │   ├── reviewRoutes.ts       # mounted at /api/reviews
│       │   └── leaveRoutes.ts        # mounted at /api/leave
│       ├── services/
│       │   ├── emailService.ts    # Gmail HTTP API — sends OTP emails
│       │   ├── googleAuthService.ts # OAuth2 client setup
│       │   ├── payrollService.ts  # hours × rate calculation
│       │   ├── feeSplitService.ts # monthly/quarterly fee splitting
│       │   └── profitCalcService.ts # revenue − payroll
│       ├── utils/
│       │   ├── apiResponse.ts     # sendSuccess / sendError helpers
│       │   ├── authHelpers.ts     # shared auth utilities
│       │   ├── otp.ts             # 6-digit OTP generator
│       │   ├── inviteCode.ts      # random invite code generator
│       │   └── dateUtils.ts       # getWeekLabel, getMonthRange
│       ├── server.ts              # App entry point
│       └── seed.ts                # Seeds demo data (org, batches, users)
│
└── tuition-frontend/
    ├── app/
    │   ├── layout.tsx             # Root HTML shell, Toaster
    │   ├── page.tsx               # / → smart redirect based on auth state
    │   ├── landing/page.tsx       # Public marketing page
    │   ├── login/page.tsx         # Email + Google login
    │   ├── register/page.tsx      # Self-registration
    │   ├── verify-email/page.tsx  # OTP entry after registration
    │   ├── auth/callback/page.tsx # Google OAuth token receiver
    │   ├── hub/page.tsx           # Org/batch selector after login
    │   ├── join/page.tsx          # Join a batch via invite code
    │   ├── org/create/page.tsx    # Create new organization
    │   ├── org/[orgId]/
    │   │   ├── layout.tsx         # Sidebar + org-owner auth guard
    │   │   ├── dashboard/page.tsx # Revenue, payroll, profit charts
    │   │   ├── batches/page.tsx   # Create & manage batches
    │   │   ├── requests/page.tsx  # Approve/reject enrollment requests
    │   │   ├── members/page.tsx   # All teachers + students in org
    │   │   ├── fees/page.tsx      # Fee generation + payment tracking
    │   │   ├── payroll/page.tsx   # Teacher payroll by month
    │   │   └── leave/page.tsx     # Leave approval center
    │   └── batch/[batchId]/
    │       ├── layout.tsx         # Sidebar + batch-member auth guard
    │       ├── page.tsx           # Batch overview
    │       ├── lectures/page.tsx  # Start/end lectures, mark attendance
    │       ├── leave/page.tsx     # Teacher: apply leave / Student: view
    │       ├── fees/page.tsx      # Student fee history
    │       └── review/page.tsx    # Student→teacher weekly rating
    ├── components/
    │   ├── shared/Sidebar.tsx     # Context-aware nav (org mode vs batch mode)
    │   └── ui/                    # shadcn/ui components (button, card, dialog…)
    ├── hooks/
    │   ├── useAuth.ts             # Auth guard hook — redirects if not authenticated
    │   └── useFetch.ts            # Generic data-fetching hook with loading/error
    ├── lib/
    │   ├── axiosInstance.ts       # Pre-configured Axios: baseURL, Bearer injection, 401 refresh
    │   ├── dateUtils.ts           # formatDate, getWeekLabel
    │   └── utils.ts               # cn() — Tailwind class merger
    ├── store/
    │   └── authStore.ts           # Zustand: accessToken (in-memory), user, orgs, enrollments
    └── types/
        ├── user.ts                # AuthUser, Organization, Enrollment interfaces
        ├── batch.ts               # Batch, TimetableSlot interfaces
        └── fee.ts                 # Fee interface
```

---

## Database Models

### User

No `role` field. Roles are assigned per-batch via `Enrollment`.

| Field | Type | Notes |
|---|---|---|
| name | String | Required |
| email | String | Unique, lowercase |
| passwordHash | String | Optional (not set for Google-only accounts) |
| designation | String | e.g. "Principal", "Math Teacher" |
| hourlyRate | Number | Used for teacher payroll calculation |
| studentDetails | Object | `feePaymentType` (LUMP_SUM/MONTHLY/QUARTERLY), `parentContact` |
| verified | Boolean | Must be `true` to log in via email+password |
| googleId | String | Sparse unique — Google OAuth ID |
| avatar | String | URL from Google profile picture |
| authProvider | Enum | `local` / `google` / `both` |
| isActive | Boolean | Soft-delete flag |

### Organization

| Field | Type | Notes |
|---|---|---|
| name | String | Required |
| ownerId | ObjectId → User | The creating user; determines ownership |
| description | String | Optional |
| isActive | Boolean | Soft-delete flag |

### Batch

| Field | Type | Notes |
|---|---|---|
| organizationId | ObjectId → Organization | Required |
| name | String | e.g. "Class 10 Mathematics (Morning)" |
| standard | String | Grade/class |
| subject | String | Subject name |
| totalCourseFee | Number | Total fee for the entire course |
| timetable | Array of `{day, startTime, endTime}` | Weekly schedule slots |
| inviteCode | String | Unique, uppercase — used to join the batch |
| inviteCodeActive | Boolean | Owner can disable joining |

### Enrollment

Bridges users to batches. One record per user per batch.

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | |
| batchId | ObjectId → Batch | |
| role | Enum | `TEACHER` or `STUDENT` |
| status | Enum | `ACTIVE` or `REMOVED` |
| joinedAt | Date | |

> Compound unique index on `{userId, batchId}` — a user can only be enrolled once per batch.

### EnrollmentRequest

Pending join requests submitted via invite code.

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | Requesting user |
| batchId | ObjectId → Batch | Target batch |
| inviteCode | String | The code used to request |
| role | Enum | `TEACHER` or `STUDENT` |
| status | Enum | `PENDING` / `APPROVED` / `REJECTED` |

### Session

Tracks active refresh tokens for secure rotation and `logout-all`.

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | |
| tokenHash | String | bcrypt-hashed refresh token |
| expiresAt | Date | 7 days from creation; indexed with TTL |
| userAgent | String | Browser/client identifier |

### Otp

Short-lived email verification codes.

| Field | Type | Notes |
|---|---|---|
| userId | ObjectId → User | |
| code | String | 6-digit numeric string |
| expiresAt | Date | 10 minutes; TTL indexed |

### Fee

| Field | Type | Notes |
|---|---|---|
| studentId | ObjectId → User | |
| batchId | ObjectId → Batch | |
| month | String | e.g. `"2026-07"` |
| amount | Number | |
| status | Enum | `PENDING` or `PAID` |
| paidAt | Date | Set when owner marks as paid |

### LectureLog

| Field | Type | Notes |
|---|---|---|
| teacherId | ObjectId → User | |
| batchId | ObjectId → Batch | |
| startTime | Date | |
| endTime | Date | Set when teacher ends the lecture |
| durationHours | Number | Auto-calculated: `(endTime - startTime) / 3600000` |
| status | Enum | `ACTIVE` or `ENDED` |

### Leave

| Field | Type | Notes |
|---|---|---|
| teacherId | ObjectId → User | |
| batchId | ObjectId → Batch | Which batch context |
| date | Date | Requested leave date |
| reason | String | |
| status | Enum | `PENDING` / `APPROVED` / `REJECTED` |
| approvedBy | ObjectId → User | Owner who acted on request |

### Review

| Field | Type | Notes |
|---|---|---|
| studentId | ObjectId → User | |
| teacherId | ObjectId → User | |
| batchId | ObjectId → Batch | |
| weekLabel | String | `"2026-07-W3"` — unique key to prevent duplicate weekly ratings |
| rating | Number | 1–5 stars |
| comment | String | Optional text |

---

## Authentication System

### Two auth paths

```
┌─ Email + Password ──────────────────────────────────────────┐
│  POST /api/auth/register   → creates unverified user        │
│                            → sends 6-digit OTP via Gmail    │
│  POST /api/auth/verify-email { email, otp }                 │
│                            → marks user verified            │
│                            → returns { accessToken }        │
│                            → sets refreshToken httpOnly cookie│
│  POST /api/auth/login      → checks password + verified flag │
│                            → returns { accessToken }         │
│                            → sets refreshToken httpOnly cookie│
└──────────────────────────────────────────────────────────────┘

┌─ Google OAuth ───────────────────────────────────────────────┐
│  GET  /api/auth/google         → redirects to Google         │
│  GET  /api/auth/google/callback                              │
│         → upserts user (creates or links Google account)    │
│         → marks verified = true                             │
│         → creates Session, issues tokens                    │
│         → redirects to FRONTEND_URL/auth/callback?token=... │
│  Frontend /auth/callback reads ?token= param                │
│         → calls loginWithToken(token) on authStore          │
└──────────────────────────────────────────────────────────────┘
```

### Token rotation

- **Access token:** 15 min lifetime, returned in JSON body, stored in-memory (Zustand) only — never in `localStorage`
- **Refresh token:** 7 day lifetime, stored as httpOnly cookie; rotated on every use; old token is immediately invalidated in the `Session` collection
- **logout-all:** Deletes all `Session` records for the user, invalidating every device simultaneously

### Middleware chain

```
Request
  │
  ▼
authMiddleware.authenticate
  Reads Authorization: Bearer <token>
  Looks up Session in DB (not just jwt.verify)
  Sets req.user = { userId, sessionId }
  │
  ▼
orgGuard (optional — org-scoped routes only)
  requireOrgOwner('orgId')      → 403 if not org.ownerId
  requireOrgMemberOrOwner(...)  → 403 if neither owner nor enrolled
  │
  ▼
Controller
```

---

## API Endpoints Reference

All endpoints are prefixed with `/api`. Timestamps are ISO 8601.

### Auth — `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Create account; sends OTP to email |
| POST | `/verify-email` | — | Submit OTP to activate account |
| POST | `/resend-otp` | — | Resend a fresh OTP to email |
| POST | `/login` | — | Email+password login; sets cookie |
| GET | `/google` | — | Redirect to Google OAuth consent screen |
| GET | `/google/callback` | — | Google callback; redirects to frontend |
| POST | `/refresh-token` | cookie | Rotate refresh token; returns new access token |
| POST | `/logout` | cookie | Delete current session |
| POST | `/logout-all` | Bearer | Delete all sessions for this user |
| GET | `/me` | Bearer | Returns user profile + organizations + enrollments |

### Organizations — `/api/orgs`

All routes require Bearer token.

| Method | Path | Guard | Description |
|---|---|---|---|
| POST | `/` | Authenticated | Create a new organization |
| GET | `/mine` | Authenticated | List orgs where caller is owner |
| GET | `/:orgId` | Member or Owner | Get org details |
| PUT | `/:orgId` | Owner only | Update org name/description |
| DELETE | `/:orgId` | Owner only | Deactivate org (soft delete) |
| GET | `/:orgId/members` | Owner only | List all enrolled users across org batches |
| GET | `/:orgId/dashboard` | Owner only | Revenue, payroll, profit stats |
| POST | `/:orgId/batches` | Owner only | Create a new batch inside this org |
| GET | `/:orgId/batches` | Owner only | List all batches in this org |
| GET | `/:orgId/requests` | Owner only | List pending enrollment requests |

### Enrollments — `/api/enroll`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| POST | `/request` | Submit a join request using an invite code |
| GET | `/my-requests` | View your own pending/past requests |
| GET | `/my-batches` | List batches you are enrolled in |
| GET | `/requests` | (Owner) View enrollment requests for their orgs |
| PUT | `/requests/:id/approve` | (Owner) Approve a pending request |
| PUT | `/requests/:id/reject` | (Owner) Reject a pending request |
| POST | `/direct` | (Owner) Directly enroll a user without a request |
| DELETE | `/:enrollmentId` | Remove an enrollment |

### Batches — `/api/batches`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| POST | `/create` | Create batch (org ownership verified via `organizationId` in body) |
| GET | `/` | List batches you own or are enrolled in |
| GET | `/:id` | Get batch details + timetable |
| PUT | `/:id` | (Org Owner) Update batch details |
| PUT | `/:id/timetable` | (Org Owner) Replace timetable slots |
| POST | `/:id/regenerate-code` | (Org Owner) Generate a new random invite code |
| PATCH | `/:id/toggle-code` | (Org Owner) Enable/disable invite code joining |

### Users — `/api/users`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| GET | `/?orgId=&role=` | List users scoped to an org (filter by TEACHER/STUDENT) |
| GET | `/:id` | Get one user (self or org owner) |
| PUT | `/:id` | Update user profile (self or org owner) |
| DELETE | `/:id` | Deactivate user or remove from org batches |

### Fees — `/api/fees`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| POST | `/generate` | (Org Owner) Generate monthly fee records for a batch |
| PUT | `/pay/:dueId` | (Org Owner) Mark a fee record as PAID |
| GET | `/profit?orgId=` | (Org Owner) Revenue minus payroll profit dashboard |
| GET | `/student/:studentId` | Student's fee history (self or org owner) |

### Lectures & Attendance — `/api`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| POST | `/lectures/start` | (Batch Teacher) Start a lecture session |
| PUT | `/lectures/:id/end` | (Batch Teacher) End a lecture and calculate hours |
| POST | `/attendance/mark` | (Batch Teacher) Mark students present/absent for a lecture |
| GET | `/attendance/report/:studentId` | Get student attendance grouped by batch |

### Payroll — `/api/payroll`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| GET | `/?orgId=` | (Org Owner) Payroll summary for all teachers in org |
| GET | `/:teacherId?orgId=` | Per-teacher payroll (org owner or teacher themselves) |

### Reviews — `/api/reviews`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| POST | `/submit` | (Enrolled Student) Submit weekly star rating for teacher |
| GET | `/teacher/:teacherId` | Org Owner or teacher — view all reviews + average |

### Leave — `/api/leave`

All routes require Bearer token.

| Method | Path | Description |
|---|---|---|
| POST | `/apply` | (Teacher) Submit a leave request |
| GET | `/my` | (Teacher) Own leave history |
| GET | `/` | (Org Owner) All leave requests in their orgs |
| PUT | `/:id/approve` | (Org Owner) Approve or reject a leave request |

### Miscellaneous

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | — | Server health check `{ status: "ok", timestamp }` |

---

## Frontend Routes

### Static Pages

| Route | Page | Description |
|---|---|---|
| `/` | Root redirect | Smart redirect based on auth state and org/batch context |
| `/landing` | Landing page | Public marketing page with animations |
| `/login` | Login | Email+password or Google OAuth |
| `/register` | Register | Self-registration form |
| `/verify-email` | OTP entry | 6-digit code entry after registration |
| `/auth/callback` | OAuth callback | Receives Google OAuth token from backend |
| `/hub` | Hub | Lists all orgs you own and batches you're enrolled in |
| `/join` | Join batch | Enter an invite code to request batch access |
| `/org/create` | Create org | Form to create a new organization |

### Organization Pages — `/org/[orgId]/*`

Requires the caller to be the organization's owner.

| Route | Description |
|---|---|
| `/org/[orgId]/dashboard` | Revenue, payroll, profit charts (Recharts) |
| `/org/[orgId]/batches` | Create batches, manage invite codes |
| `/org/[orgId]/requests` | Approve or reject enrollment requests |
| `/org/[orgId]/members` | View all teachers and students in org |
| `/org/[orgId]/fees` | Generate monthly fees, mark payments |
| `/org/[orgId]/payroll` | Teacher payroll by month |
| `/org/[orgId]/leave` | Leave approval center |

### Batch Pages — `/batch/[batchId]/*`

Visible to enrolled members (teachers and students) of the batch.

| Route | Visible To | Description |
|---|---|---|
| `/batch/[batchId]` | All members | Batch overview, timetable |
| `/batch/[batchId]/lectures` | Teacher | Start/end lectures, mark attendance |
| `/batch/[batchId]/leave` | Teacher | Apply for leave; Student: view schedule |
| `/batch/[batchId]/fees` | Student | Personal fee history and status |
| `/batch/[batchId]/review` | Student | Submit weekly teacher rating (once per week) |

---

## How to Run Locally

### Prerequisites

- **Node.js** v18 or higher (`node --version`)
- **npm** v9+ (bundled with Node.js)
- **MongoDB Atlas** account (free tier works) — OR a local MongoDB instance
- **Google Cloud project** (required for OTP emails and Google sign-in — see [Google Cloud Setup](#google-cloud-setup))

---

### Step 1: Clone & install

```bash
git clone <your-repo-url>
cd Academia

# Install backend dependencies
cd tuition-backend
npm install

# Install frontend dependencies
cd ../tuition-frontend
npm install
```

---

### Step 2: Configure environment variables

**Backend** — create `tuition-backend/.env` (see [Environment Variables](#environment-variables) for all keys):

```bash
cp tuition-backend/.env.example tuition-backend/.env   # if the example exists
# Then edit the file and fill in real values
```

**Frontend** — create `tuition-frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

### Step 3: Seed demo data

```bash
cd tuition-backend
npm run seed
```

This creates one organization, two batches, one owner, two teachers, and three students — all with `verified: true` so email+password login works immediately.

---

### Step 4: Start the servers

Open two terminals:

**Terminal 1 — backend:**

```bash
cd tuition-backend
npm run dev
# → Server running on http://localhost:5000
```

**Terminal 2 — frontend:**

```bash
cd tuition-frontend
npm run dev
# → Frontend running on http://localhost:3000
```

---

### Step 5: Open in browser

Navigate to **http://localhost:3000** — you will be redirected to the landing page.

Log in with one of the [demo accounts](#demo-accounts) or register a new account.

---

### Production build

```bash
# Backend
cd tuition-backend
npm run build          # tsc → dist/
npm start              # node dist/server.js

# Frontend
cd tuition-frontend
npm run build          # Next.js production build
npm start              # Serves on port 3000
```

---

## Environment Variables

### Backend — `tuition-backend/.env`

```env
# ─── Required ─────────────────────────────────────────────────────────────────

# MongoDB connection string (Atlas or local)
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/academia

# Secret used to sign access + refresh JWT tokens — make it long and random
JWT_SECRET=your_super_secret_key_here_at_least_32_characters

# Port the backend listens on
PORT=5000

# ─── Google (required for OTP emails + Google sign-in) ────────────────────────

# From Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxx

# Long-lived refresh token for the Gmail-sending Google account
# (see Google Cloud Setup section for how to generate this)
GOOGLE_REFRESH_TOKEN=1//xxxx

# Gmail address that OTP emails are sent FROM
GOOGLE_USER=your-sending-account@gmail.com

# Must exactly match the URI registered in Google Cloud Console
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Frontend URL for CORS and OAuth redirect
FRONTEND_URL=http://localhost:3000

# ─── Optional ─────────────────────────────────────────────────────────────────

# Set to "production" in deployed environments
NODE_ENV=development
```

> **Never commit `.env` to Git.** Both `.gitignore` files already exclude it.

### Frontend — `tuition-frontend/.env.local`

```env
# Full URL to the backend API (no trailing slash)
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Google Cloud Setup

You need a Google Cloud project to enable:
1. **Gmail API** — sends OTP verification emails via `GOOGLE_REFRESH_TOKEN`
2. **Google OAuth** — powers the "Sign in with Google" button

### Step 1: Create a project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (e.g. "Academia Dev")

### Step 2: Enable APIs

Go to **APIs & Services → Library** and enable:
- **Gmail API**
- **Google+ API** (or People API)

### Step 3: Configure OAuth Consent Screen

1. **APIs & Services → OAuth consent screen**
2. User Type: **External**
3. Fill in: App name, User support email, Developer contact
4. Add scopes: `email`, `profile`, `https://www.googleapis.com/auth/gmail.send`
5. Add your Gmail address as a **Test user**

### Step 4: Create OAuth 2.0 Credentials

1. **APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID**
2. Application type: **Web application**
3. Authorized redirect URIs: `http://localhost:5000/api/auth/google/callback`
4. Copy **Client ID** and **Client Secret** into `.env`

### Step 5: Generate a Refresh Token for Gmail API

The backend needs a long-lived refresh token to send emails from your Gmail account.

**Option A: OAuth Playground (easiest)**

1. Go to [developers.google.com/oauthplayground](https://developers.google.com/oauthplayground)
2. Click the ⚙ gear icon → check **"Use your own OAuth credentials"**
3. Enter your Client ID and Secret
4. In Step 1 select scope: `https://www.googleapis.com/auth/gmail.send`
5. Click **"Authorize APIs"** → sign in with your Gmail account
6. In Step 2 → **"Exchange authorization code for tokens"**
7. Copy the `refresh_token` value → paste as `GOOGLE_REFRESH_TOKEN` in `.env`

> **Important:** Google testing-mode refresh tokens expire after **7 days**. Publish your OAuth consent screen to production or add your email as a verified test user to avoid expiry.

---

## Demo Accounts

After running `npm run seed` in the backend:

| Role | Email | Password | Context |
|---|---|---|---|
| Org Owner | `owner@academia.com` | `owner123` | Owns "Demo Institute", manages all batches |
| Teacher | `priya@academia.com` | `teacher123` | Enrolled as TEACHER in Mathematics batch |
| Teacher | `rahul@academia.com` | `teacher123` | Enrolled as TEACHER in Science batch |
| Student | `aarav@academia.com` | `student123` | Enrolled in Mathematics batch |
| Student | `meera@academia.com` | `student123` | Enrolled in Mathematics batch |
| Student | `rohan@academia.com` | `student123` | Enrolled in Science batch |

> All seeded accounts have `verified: true` and can log in immediately via email+password.

---

## Key Concepts for New Contributors

### Why no `role` field on User?

Traditional RBAC stores `role: 'TEACHER'` on the user document. That breaks multi-tenancy — a person could teach at one institute and study at another. Academia solves this with `Enrollment`:

```
User ──→ Enrollment (role: TEACHER) ──→ Batch A (org: School 1)
     └──→ Enrollment (role: STUDENT) ──→ Batch B (org: College X)
```

The backend checks the calling user's enrollment record (not a user field) to determine what they can do in a given batch context.

### How the invite-code flow works

```
1. Owner creates a batch → inviteCode is auto-generated (e.g. "XK9T4A")
2. Owner shares the code with users (WhatsApp, email, etc.)
3. User goes to /join → enters the code
4. Frontend calls POST /api/enroll/request { inviteCode }
5. Backend creates an EnrollmentRequest (status: PENDING)
6. Owner sees it at /org/[orgId]/requests → Approve or Reject
7. On Approve → an Enrollment record is created (ACTIVE)
8. User can now access the batch pages
```

Owners can also directly enroll users without the request flow via POST `/api/enroll/direct`.

### Access token is never stored in localStorage

```
Login response
    │
    ├── accessToken  → stored in Zustand (JavaScript memory only)
    │                   lost on page refresh
    │
    └── refreshToken → httpOnly cookie (browser stores it, JS cannot read it)
                       sent automatically by browser with withCredentials: true

On page refresh:
    authStore.refreshSession() → POST /refresh-token (cookie sent automatically)
    → receives new accessToken → stored in Zustand again
```

This protects against XSS attacks: even if malicious JS runs on the page, it cannot steal the refresh token.

### How `axiosInstance` works

Every API call in the frontend goes through `lib/axiosInstance.ts`:

1. **Request interceptor:** reads `accessToken` from Zustand → adds `Authorization: Bearer <token>` header automatically
2. **Response interceptor:** if the server returns `401 Unauthorized` (token expired), it calls `refreshSession()` once and retries the original request with the new token
3. If refresh also fails (cookie expired/revoked) → `clearAuth()` is called → user redirected to `/login`

### Sidebar context

The sidebar (`components/shared/Sidebar.tsx`) has two modes:

- **Org mode** (`/org/[orgId]/*`): shows org-owner navigation (dashboard, batches, members, fees, payroll, leave)
- **Batch mode** (`/batch/[batchId]/*`): shows context-aware batch navigation based on the caller's enrollment role (teacher sees lectures+leave; student sees fees+review)

---

## File Count Summary

| Area | Count | Key Files |
|---|---|---|
| Backend models | 12 | User, Organization, Batch, Enrollment, EnrollmentRequest, Session, Otp, Fee, LectureLog, Attendance, Leave, Review |
| Backend controllers | 10 | auth, organization, enrollment, batch, user, attendance, fee, payroll, review, leave |
| Backend routes | 10 | (one per controller) |
| Backend middleware | 3 | authMiddleware, orgGuard, errorHandler |
| Backend services | 5 | emailService, googleAuthService, payrollService, feeSplitService, profitCalcService |
| Backend utils | 5 | apiResponse, authHelpers, otp, inviteCode, dateUtils |
| Backend config | 2 | db, env |
| Frontend pages | 21 | root, landing, login, register, verify-email, auth/callback, hub, join, org/create, 7× org/[orgId], 5× batch/[batchId] |
| Frontend layouts | 3 | root, org/[orgId], batch/[batchId] |
| Frontend hooks | 2 | useAuth, useFetch |
| Frontend lib | 3 | axiosInstance, dateUtils, utils |
| Frontend store | 1 | authStore (Zustand) |
| Frontend types | 3 | user, batch, fee |

---

Built for Indian tuition institutes. Simple. Fast. Multi-tenant.
