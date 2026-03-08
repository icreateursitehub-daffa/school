# Technical Knowledge Base & System Architecture

## 1. System Architecture
- **Framework**: Next.js (App Router) serving as a unified full-stack application.
- **Frontend**: React, TailwindCSS, Framer Motion (premium UI design), Context API / Zustand for state.
- **Backend**: Next.js API Routes (Node.js runtime).
- **Database**: PostgreSQL with Prisma ORM. Local testing or Supabase for rapid iteration.
- **Hosting**: Cloud-ready (AWS, DigitalOcean, Vercel for Next.js, or local servers using Docker).

## 2. Directory Structure Conventions
```text
/src
  /app           # Next.js App Router pages and API routes
    /(dashboard) # Role-protected dashboards
    /api         # Backend REST endpoints
  /components    # Reusable UI React components
    /ui          # Core atomic UI primitives (buttons, inputs)
    /forms       # Complex form elements
  /lib           # Utility functions, Prisma client, validation schemas
  /hooks         # Custom React hooks
```

## 3. Database Schema Concept (High Level)

### User / Authentication
- `User` table: id, email, password_hash, role (ENUM: superadmin, admin, teacher, student, parent), created_at.
- `Profile` tables linked to User (e.g., `TeacherProfile`, `StudentProfile`).

### Academic Core
- `School`: id, name, logo, address, contact_email.
- `Class`: id, school_id, name (e.g. "Standard 1", "Form 4").
- `Stream`: id, class_id, name (e.g. "A", "B").
- `Subject`: id, name, code, class_level.
- `Enrollment`: Links Student to a Class/Stream for an Academic Year.

### Grading & Exams
- `ExamDefinition`: id, type (Monthly, Terminal), term, academic_year, max_score.
- `ExamResult`: id, student_id, exam_id, subject_id, score, comment.

### Fees & Finance
- `Invoice`: student_id, term, total_amount, status (paid, partial, pending).
- `Payment`: invoice_id, amount_paid, payment_method, integration_ref (M-Pesa ref).

## 4. Tanzanian Education Specifics
When initializing classes via automation or seeding:
- **Primary Set**: "Standard 1" through "Standard 7".
- **Secondary Set**: "Form 1" through "Form 6". (O-Level Form 1-4, A-Level Form 5-6).
- Grading logic depends on the level, but a typical structure follows NECTA (National Examinations Council of Tanzania) grade bands.

## 5. Security & RBAC Flow
- **Authentication**: JWT-based or NextAuth session management.
- **Middlewares**: `middleware.ts` will strictly guard routes. E.g., `/dashboard/teacher` throws 403 if `user.role !== 'teacher'`.
- All database queries must scope to the `school_id` derived from the current user session to ensure multi-tenant safety.
