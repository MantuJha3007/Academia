# AcademiaTrack — Attendance & Expense Tracker for Institutions
This document outlines the technical stack, database schema, and implemented features of the AcademiaTrack application.

---

## 🛠️ Technology Stack & Tools Used

*   **Core Framework**: Next.js 16 (App Router) using React 19 and TypeScript.
*   **Database & ORM**: Prisma v7.8.0 with PostgreSQL client adapter (`@prisma/adapter-pg` & `pg`).
*   **Authentication**: NextAuth.js (Auth.js) v5.0.0-beta.31.
    *   Credentials-based password authentication using `bcrypt` for hashing.
    *   OTP-based verification (mocked to `123456` in development mode).
    *   Session callbacks that persist user roles (`OWNER`, `TEACHER`, `STUDENT`, `STAFF`) to the client-side session.
*   **Styling**: Tailwind CSS v4.0 with a custom-themed **Classroom Vibe** palette:
    *   `board`: Chalkboard greens (`#0b301e` to `#edf6f0`).
    *   `chalk`: Creamy off-whites for surfaces (`#f8f7f4`, `#ede9df`).
    *   `wood`: Amber and golden browns representing wooden desks (`#d69c47`, `#b87d2e`).
    *   `ink`: Charcoal dark tones for readable text (`#141410`, `#787860`).
*   **Mail Service**: `nodemailer` for sending automated welcome emails with default credentials to newly created accounts.
*   **Validation**: `zod` for request payload validation.

---

## 🗄️ Database Models (`prisma/schema.prisma`)

The database architecture is designed to support multi-role classrooms:

### Enums
*   `Role`: `OWNER` | `TEACHER` | `STUDENT` | `STAFF`
*   `FeeType`: `MONTHLY` | `LUMP_SUM`
*   `PaymentMethod`: `ONLINE` | `CASH`

### Models
1.  **`User`**: Core user record storing names, emails, roles, encrypted passwords, student designations, grades, standards, and references to classes/attendances/fees.
2.  **`Class`**: Represents scheduled sessions, linking topic details, duration (minutes), date, and the supervising `Teacher` (`User`).
3.  **`Attendance`**: Links users (Students/Teachers) to classes or general dates, marking daily presence/absence status.
4.  **`Fee`**: Tracks invoice records for students, containing payment status, due dates, amount, and payment methods.
5.  **`Review`**: Enables post-class ratings and text feedback between students, teachers, and classes.

---

## 🚀 Implemented Features

### 1. Landing Page (`/`)
*   **Modern Design**: Styled using the rich custom classroom color palette.
*   **Features Section**: Showcases key operations (Student Roster, Daily Attendance, Fee Management).
*   **Aggregated Metrics**: Highlights simulated usage statistics (500+ Students, 98% Satisfaction, etc.).
*   **Responsive Layout**: Optimized for mobile, tablet, and desktop viewports.

### 2. Authentication System (`/login`)
*   **Dual Panel UI**: Split layout containing an educational feature sidebar on the left and a form panel on the right.
*   **Multiple Auth Modes**: Allows users to switch seamlessly between standard Password login and OTP login.
*   **Auth.js v5 Client Workaround**: Uses a direct POST request flow to the Credentials/OTP endpoint with validation check rather than calling the standard `signIn` client helper, bypassing NextAuth v5 client redirection issues to render precise, inline error warnings.
*   **Role-Based Landing Redirects**: Detects logged-in role and forwards automatically to:
    *   `OWNER` ➡️ `/owner`
    *   `TEACHER` ➡️ `/teacher`
    *   `STUDENT` ➡️ `/student`

### 3. Owner Dashboard (`/owner`)
*   **Data Aggregation Cards**: Queries Prisma to display real-time metrics:
    *   **Total Revenue**: Aggregated sum of paid student invoices.
    *   **Outstanding Fees**: Aggregated sum of unpaid student invoices.
    *   **Students Present**: Attendance count for students today.
    *   **Teachers Present**: Attendance count for teachers today.
*   **System stats card**: Displays total registered members.
*   **Quick Actions**: Prominent links to quickly create accounts or handle fees.

### 4. User Management Portal (`/owner/users`)
*   **User Registry Grid**: Interactive listing displaying the user's name, email, role, and registration date.
*   **Dynamic Search**: Client-side filtering across all table records by name, email, or role.
*   **Dynamic Creation Modal**: Adds new `STUDENT` or `TEACHER` users through a modal dialog:
    *   Generates a safe default password (role prefix + 4 random digits).
    *   Encrypts password via `bcrypt`.
    *   Sends a professional welcome email containing their credentials via SMTP transporter.
    *   Outputs the generated credentials inline on successful creation to avoid blocking developers if SMTP configuration is missing locally.

### 5. Teacher Portal (`/teacher`)
*   **Overview Stats**: Classroom indicators for Today's Classes, Weekly Hours Logged, Enrolled Students, and Average Attendance.
*   **Placeholder Sections**: Structural templates for daily class schedules and attendance-marking functions.

### 6. Student Portal (`/student`)
*   **Personal Overview Stats**: Personalized student stats for monthly attendance rate, outstanding fee balance, classes scheduled today, and active subjects.
*   **Placeholder Sections**: Visual widgets prepared for daily schedules and invoice payment logs.
