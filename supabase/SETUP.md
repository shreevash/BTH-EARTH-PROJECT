# BTH Creator Portal — setup guide

The portal is committed as a frontend, but it will not accept uploads until its Supabase backend is connected. GitHub Pages is static hosting; it cannot safely store submissions or administer accounts on its own.

## 1. Create a Supabase project
Create a project in Supabase. Use a trusted adult project owner for account ownership and billing settings. Keep the database password private.

## 2. Create the database and private file bucket
Open **SQL Editor** in Supabase and run the complete contents of [schema.sql](schema.sql). This creates the submissions table, reviewer roles, row-level security policies and a private 50 MB file bucket.

## 3. Connect the website
In Supabase project settings, copy the Project URL and the public anon/publishable key. Never use or expose the service_role/secret key in website code.

Create a file named `supabase-config.js` in the repository root using the template in [supabase-config.example.js](../supabase-config.example.js). Replace the two placeholder values. Do not put a service_role key here.

## 4. Configure authentication
In Supabase Authentication settings, enable Email provider. For the first test, keep email confirmation enabled and configure the allowed site URL as your GitHub Pages URL:
`https://shreevash.github.io/BTH-EARTH-PROJECT`
Add the matching redirect URL if Supabase asks for one.

## 5. Create reviewer access
Create the project owner's account from creator.html, then find that account's UUID in Supabase Authentication → Users. In SQL Editor run:
`insert into public.user_roles(user_id, role) values ('PASTE-OWNER-UUID-HERE','admin');`
Only trusted adult project administrators should receive this role. Never give reviewer access to ordinary creators.

## 6. Test
Open creator.html, create a test account, upload a harmless sample file under 50 MB, and confirm that a BTH submission ID appears. Open admin.html using the authorized reviewer account and test changing the status. Verify that an ordinary creator cannot open the admin desk or another user's files.

## Current limitations
- One file per submission; 50 MB maximum.
- Email/password accounts; no public profiles or public leaderboard.
- Supported file types are listed in the portal form and storage bucket.
- The review desk is protected by database roles and row-level security, not by hiding its URL.
- This is an initial community workflow. Add a privacy notice, terms, creator licence, moderation process and adult review before inviting the public.
- Never ask minors to share home addresses, school names, phone numbers or other sensitive personal information.
