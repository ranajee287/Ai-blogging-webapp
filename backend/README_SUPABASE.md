# Supabase Backend — Quick Start Guide

You have successfully migrated to the Supabase-driven architecture!

### 1. Database Setup
1.  Open your **Supabase Dashboard** -> **SQL Editor**.
2.  Open the [supabase_schema.sql](./supabase_schema.sql) file in this directory.
3.  Copy and paste the entire content and click **Run**.
    *This creates your Categories, Posts, and Admin profile tables with Row Level Security.*

### 2. Environment Variables
1.  Open your **Supabase Dashboard** -> **Settings** -> **API**.
2.  Copy your **Project URL**, **anon public key**, and **service_role secret key**.
3.  Paste them into your [.env](./.env) file replacing the placeholders.

### 3. Creating an Admin User
1.  Go to **Supabase Dashboard** -> **Authentication** -> **Users**.
2.  Click **Invite User** or **Add User**.
3.  Enter your email and a password.
    *Once created, you can log in at http://localhost:5174/login.*

### 4. Install New Dependencies
Run this in your `backend` terminal:
```bash
npm install @supabase/supabase-js helmet
```

### 5. Running the App
```bash
npm run dev
```

---
**Note:** You can now safely delete the `backend/prisma` and `backend/lib/prisma.js` files as they are no longer used.
