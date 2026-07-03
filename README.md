# Children's Book Generator - Supabase Admin Setup Instructions

This project uses Supabase Auth + Admin Roles to control administrative access to the platform catalogs, AI models, prompts, and order histories.

## How to Set Up an Admin User

To register and authorize a new administrator, follow these steps:

1. **Create Supabase Auth User:**
   - Go to your **Supabase Dashboard** -> **Authentication** -> **Users**.
   - Click **Add User** -> **Create User**.
   - Input the administrator's email and password, then click **Create**.

2. **Retrieve User UUID:**
   - Copy the newly created user's **User UID** (UUID) from the Users list.

3. **Authorize in `admin_users` table:**
   - Go to your **Supabase SQL Editor**.
   - Run the following SQL command to link the Auth user with active admin roles:
     ```sql
     insert into public.admin_users (user_id, email, role, is_active)
     values (
       'USER_UUID_HERE', 
       'admin@email.com', 
       'admin', 
       true
     );
     ```
     *(Replace `USER_UUID_HERE` with the copied UID and `admin@email.com` with the administrator's email).*

Now, the user can navigate to `/admin/login`, enter their email and password, and safely enter the admin console!
