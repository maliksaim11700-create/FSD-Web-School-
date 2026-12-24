# FSD Web School — Supabase Integration Guide

This guide explains how to connect your deployed FSD Web School website (on Netlify or local) to your Supabase project without changing any of the existing UI/UX, design, animations, or functionality.

---

## 1. Project Files Created for Supabase
1. **`/src/lib/supabaseClient.ts`**: Reusable Supabase client initialized with your environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`).
2. **`/supabase_schema.sql`**: Complete PostgreSQL SQL migration script containing all required tables, relationships, storage bucket configuration, and Row Level Security (RLS) policies.

---

## 2. Step-by-Step Supabase Setup

### Step A: Run the SQL Schema in Supabase
1. Open your [Supabase Dashboard](https://app.supabase.com) and select your project.
2. Navigate to the **SQL Editor** in the left sidebar.
3. Click **New Query**, copy the entire contents of **`/supabase_schema.sql`** from your workspace, and paste it into the SQL editor.
4. Click **Run** to create all database tables (`admins`, `teachers`, `students`, `classes`, `sections`, `subjects`, `attendance`, `marks`, `published_results`, `fees`, `admissions`, `teacher_applications`, `notices`, `gallery`, `events`, `student_leaves`), storage buckets (`school-assets`), and RLS policies.

### Step B: Configure Storage Bucket
1. In your Supabase dashboard, go to **Storage**.
2. Verify that the bucket named **`school-assets`** was created and set to **Public**.
3. This bucket handles student profile photos, teacher avatars, gallery pictures, and document attachments.

### Step C: Set Environment Variables in Netlify
To connect your Netlify deployment to Supabase:
1. Log in to your Netlify dashboard and select your **FSD Web School** site.
2. Go to **Site settings** → **Environment variables**.
3. Add the following two environment variables:
   - **`VITE_SUPABASE_URL`**: Your Supabase project URL (e.g. `https://xyzproject.supabase.co`)
   - **`VITE_SUPABASE_ANON_KEY`**: Your Supabase anonymous public API key
4. Trigger a new deploy (or clear cache and deploy) so Netlify builds with your Supabase credentials.

---

## 3. Security & RLS Policies
- Row Level Security (RLS) is enabled on all tables.
- Public read policies are configured for classes, sections, subjects, notices, gallery, events, and published results so visitors and parents can view school updates.
- Authenticated and anonymous public insert policies allow secure teacher applications, student admissions inquiries, and student leave submissions.
- Staff and admin tables are protected under admin/teacher authentication roles.
