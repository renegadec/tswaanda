# Share the Naturday tracker with Supabase + Vercel

This is the cloud setup for using the tracker from different phones, tablets and computers.

- **Supabase Auth** signs team members in with email and password.
- **Supabase Postgres** stores one shared `ops_state` row (a JSON snapshot of all records).
- **Vercel** hosts the site and the `/api/ops/export` function that builds the Excel workbook.
- The existing local server and JSON file keep working as an offline fallback when the two Supabase variables are not set.

You do not need to run the tracker server on a computer for the cloud setup.

![Naturday operations sign-in screen](./screenshots/sign-in.png)

## 1. One-time Supabase setup

1. Create (or open) a project at <https://supabase.com>.
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](../supabase/schema.sql), and click **Run**.

   That creates the `public.ops_state` table and Row Level Security policies: only signed-in users can read or write it. Anonymous access is removed.

3. Open **Authentication → Providers → Email** and make sure Email sign-in is enabled.
4. In the same area, turn off **Allow new users to sign up**. The tracker has no public sign-up form; create the accounts you want yourself.
5. Open **Authentication → Users → Add user**, enter the team member's email and a password, and create the user. Repeat for each person who needs access.

   If the dashboard offers **Auto Confirm User**, tick it. If you use confirmation emails instead, confirm the user before their first sign-in.

6. Copy the project URL and the public API key from **Project Settings → API**:

   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / publishable key** → `VITE_SUPABASE_ANON_KEY`

   These two values are safe to ship to the browser. **Never** use the `service_role` / secret key in a `VITE_` variable.

## 2. Vercel setup

If the repository is already connected to your Vercel project, add the variables there; otherwise import this GitHub repository first.

1. In **Vercel → Project → Settings → Environment Variables**, add:

   ```text
   VITE_SUPABASE_URL        = https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY   = your anon / publishable key
   ```

   Add them to **Production** (and to Preview if you use preview deployments). Vite bakes these values in at build time, so they must exist before the build runs.

   The build also accepts the names a Supabase/Vercel integration often creates instead: `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or `SUPABASE_URL` / `SUPABASE_ANON_KEY` (and the `*_PUBLISHABLE_KEY` variants). The two `VITE_` names are preferred and are the ones this guide uses.

2. Check the build settings:
   - Framework: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`

   These are also set in the repository's `vercel.json`, together with the SPA rewrites for `/ops` and `/products`.

3. Redeploy the project: **Vercel → Deployments → ⋯ → Redeploy** (or push a new commit).

4. Open **`https://YOUR-PROJECT.vercel.app/ops`**. You should see the sign-in screen. Sign in with a user created in step 1.5.

The first successful sign-in sees the clean starter setup (Debra, Gain, Apple / Mango / Guava unless you already changed it). Every signed-in device then reads and writes the same state row.

### What runs on Vercel

- `/ops` and `/ops/...` are the same React app as the local tracker.
- `/api/ops/export` is the function in [`api/ops/export.js`](../api/ops/export.js). The browser posts its current state and receives the Excel workbook. No service-role key is involved.
- The public website pages are unchanged.

## 3. Local development against the cloud project

Create a local `.env.local` (it is git-ignored) by copying `.env.example`:

```bash
cp .env.example .env.local
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Open the Vite URL followed by `/ops`. When the two variables exist, the app uses Supabase auth + data instead of the local JSON server.

To work in **local mode** again, remove/comment those two variables (and restart `npm run dev`). Local mode uses `npm run ops` and `.data/ops-data.json`; see the main [operations guide](./naturday-operations.md).

## 4. Moving existing local records to Supabase

Your local records in `.data/ops-data.json` are not in Git and are not automatically copied to the cloud.

1. In the local mode tracker, open **Settings → Download JSON backup**.
2. Set the Supabase variables and sign in to the cloud tracker.
3. Open **Settings → Restore from backup**, choose that JSON file, and confirm.

The whole state is replaced with your backup. Do this before entering new records in the cloud tracker.

## 5. Security and daily use notes

- The anon/publishable key is designed to be public; Row Level Security is what protects the table. Only signed-in users can read/write `ops_state`.
- Keep public sign-ups off. If someone should no longer have access, remove them in Supabase Authentication → Users.
- The browser keeps a local cache copy. **Settings → Sign out** clears the session and that local copy on the device.
- Two devices saving at exactly the same moment: the second save is stopped by the revision check and the app shows **“This tracker was changed elsewhere… Reload latest data”**. No silent overwrite.
- JSON backups still work in Settings. Excel export works through the Vercel function.
- There is no in-app “forgot password” screen yet. Reset a password from Supabase Authentication → Users, or create a new user there.

## 6. Troubleshooting

| Symptom | Check |
|---|---|
| Still sees the old local tracker, no sign-in screen | No accepted Supabase variable reached the Vercel build. Use exactly `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (or the accepted `NEXT_PUBLIC_SUPABASE_*` aliases), add them for Production, then trigger a new deployment. Vite reads them at build time; refreshing an older deployment is not enough. |
| “The shared tracker table was not found” | Run [`supabase/schema.sql`](../supabase/schema.sql) in the Supabase SQL Editor. |
| “Supabase is blocking access” | Confirm the RLS policies ran, and that you are signed in. Do not use the service role key in the browser. |
| “That email and password were not recognised” | Create the user in Authentication → Users with a password (and confirm the email if confirmation is turned on). |
| `/ops` 404s on Vercel | Make sure `vercel.json` is at the repository root and the deployment ran with this branch. |
| Excel export fails in the cloud | Check the Vercel deployment has the `api/ops/export.js` function; inspect its function logs. The local server path is not used in Supabase mode. |
| Your old local records are missing | They were not copied automatically. Use the JSON backup/restore steps in section 4. |

The schema file and this guide live in the same repository, so the SQL can be pasted directly from [`supabase/schema.sql`](../supabase/schema.sql).
