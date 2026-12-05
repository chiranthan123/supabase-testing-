# StudentDB — Supabase CRUD Demonstration

A modern, responsive React + Vite administrative dashboard demonstrating full Create, Read, Update, and Delete (CRUD) operations against a live **Supabase PostgreSQL** database using `@supabase/supabase-js`.

## Tech Stack

- **Frontend:** React 19 + Vite + JavaScript + CSS
- **Icons:** `lucide-react`
- **Database & Client:** Supabase PostgreSQL + `@supabase/supabase-js`

## Features

1. **Dashboard Overview**
   - Total number of students, registered courses, latest registered student, and total database records — all computed from live Supabase data.
   - Course enrollment breakdown and recent registrations list.
   - Manual **Refresh Database** button.
2. **Add Student**
   - Validated registration form (Full Name, Email, Age, Course, Phone).
   - Prevents duplicate emails (client-side pre-check + PostgreSQL case-insensitive unique index).
   - Success/error toast notifications and automatic form reset on success.
3. **Student Records Table**
   - Displays UUID, Full Name, Email, Age, Course, Phone, Registration Date, and Actions.
   - Real-time search by name or email, course filter dropdown, sortable columns, loading indicator, and empty-state messaging.
4. **Edit & Delete**
   - Modal form to edit any student field and persist changes by UUID.
   - Confirmation dialog before permanently deleting a record, automatically refreshing both the table and dashboard metrics.

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Create a Supabase Project & Table

1. Sign in to [Supabase](https://supabase.com/) and create a new project.
2. Open **SQL Editor** in your Supabase dashboard.
3. Copy the contents of `supabase/schema.sql` and run it. This creates:
   - The `public.students` table (`id`, `full_name`, `email`, `age`, `course`, `phone`, `created_at`, `updated_at`)
   - A case-insensitive unique index on `email`
   - An `updated_at` trigger
   - Row Level Security (RLS) policies for demo CRUD access

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. In your Supabase dashboard, go to **Project Settings -> API** and copy:
   - **Project URL** -> `VITE_SUPABASE_URL`
   - **anon / public** (or publishable) key -> `VITE_SUPABASE_ANON_KEY`
3. Paste those values into `.env`. Never use or expose your `service_role` / secret key in the frontend.

### 4. Run the Application

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## Verification & Testing Checklist

Once `.env` is configured and `supabase/schema.sql` has been executed:

1. **Create:** Add a student on the **Add Student** page and verify it appears in Supabase Table Editor (`public.students`).
2. **Persistence:** Refresh the browser and verify the student remains in the table and dashboard metrics.
3. **Update:** Click **Edit** on a student, change their name and course, save, and verify the updated row in Supabase Table Editor.
4. **Delete:** Click **Delete**, confirm in the dialog, and verify the row is removed from both the UI and Supabase.
5. **Validation & Duplicate Email:** Try submitting empty/invalid fields and an already-registered email address to verify validation errors and duplicate-email blocking.
6. **Dashboard Metrics:** Confirm Total Students, Registered Courses, Latest Registered Student, and Total Database Records update after each operation.
