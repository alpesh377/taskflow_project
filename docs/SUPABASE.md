# Supabase Setup Guide

To ensure TaskFlow functions correctly, follow these steps to set up your Supabase project.

## 1. Database Schema

Execute the following SQL in your Supabase **SQL Editor**:

```sql
-- Create tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
```

## 2. Row Level Security (RLS) Policies

Enable **RLS** on the `tasks` table and create a policy to restrict access to the authenticated user's own tasks:

```sql
-- Create Policy for SELECT (Users can only see their own tasks)
CREATE POLICY "Users can view own tasks" 
ON tasks FOR SELECT 
USING (auth.uid() = user_id);

-- Create Policy for INSERT (Users can only insert tasks for themselves)
CREATE POLICY "Users can create own tasks" 
ON tasks FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create Policy for UPDATE (Users can only update their own tasks)
CREATE POLICY "Users can update own tasks" 
ON tasks FOR UPDATE 
USING (auth.uid() = user_id);

-- Create Policy for DELETE (Users can only delete their own tasks)
CREATE POLICY "Users can delete own tasks" 
ON tasks FOR DELETE 
USING (auth.uid() = user_id);
```

## 3. Realtime Configuration

For live updates across multiple devices:
1. Go to **Database > Replication**.
2. Click on **Realtime** (next to `supabase_realtime` publication).
3. Ensure the `tasks` table is toggled **ON**.

## 4. Environment Variables

Get your `Project URL` and `Anon Key` from **Project Settings > API** and add them to your `.env` file:

```env
SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
