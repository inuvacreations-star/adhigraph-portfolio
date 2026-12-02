# TEAM ADHIGRAPH — Photography & Cinematography Portfolio

A production-ready, dark-themed editorial portfolio and studio management platform for **Team Adhigraph** (Sri Lanka), built with React, Vite, Supabase, ImageKit, and Cloudflare Pages Functions.

## Architecture Overview

- **Frontend:** React 18, Vite, React Router v6, Lucide Icons, custom editorial CSS (`#090909` dark theme, `#C7AD88` champagne accent)
- **Database & Auth:** Supabase PostgreSQL with Row Level Security (RLS) + Supabase Authentication
- **Image Hosting & Optimization:** ImageKit direct multi-file browser upload with server-side HMAC-SHA1 authentication and URL transformations (`w-`, `q-`, `f-auto`)
- **Server-Side Functions:** Cloudflare Pages Functions (`/api/imagekit-auth` & `/api/imagekit-delete`) secured via Supabase JWT verification — zero private keys exposed to the browser
- **Hosting:** GitHub + Cloudflare Pages

---

## 1. Brand Logo Setup

Place your official black Adhigraph logo file in:
- `public/logo.png` (and optionally `public/favicon.png`)

The website preserves your original black logo untouched and uses CSS (`filter: brightness(0) invert(1)`) to display it cleanly on dark backgrounds. You can also upload or update the logo URL anytime in **Admin Dashboard → Website Settings**.

---

## 2. Supabase Database & Authentication Setup

1. Open your **Supabase Dashboard → SQL Editor**.
2. Copy the entire contents of `supabase/migrations/001_initial_schema.sql` and click **Run**.
   - This creates all 7 tables (`categories`, `albums`, `photos`, `videos`, `team_members`, `inquiries`, `site_settings`), indexes, triggers, Row Level Security policies, and initial seed categories.
3. **Create your Admin User:**
   - Go to **Authentication → Users → Add User** and create your studio admin email and password.
4. **Disable Public Signups (Recommended Security Step):**
   - Go to **Authentication → Providers → Email** and turn **OFF** "Allow new users to sign up" so only admin accounts you create can access `/admin`.

---

## 3. ImageKit Configuration

1. Log into your **ImageKit Dashboard → Developer Options**.
2. Copy your:
   - **URL Endpoint** (`https://ik.imagekit.io/<your_id>`)
   - **Public Key** (`public_...`)
   - **Private Key** (`private_...`) — *keep this strictly server-side!*

---

## 4. Local Development

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.example .env
```

Fill in `.env` with your Supabase and ImageKit credentials.

To test both the React frontend AND Cloudflare Pages Functions (`/api/imagekit-auth` and `/api/imagekit-delete`) locally:

```bash
# Build once or run via Wrangler Pages Dev
npm run build
npx wrangler pages dev dist --binding IMAGEKIT_PRIVATE_KEY="your_private_key" IMAGEKIT_PUBLIC_KEY="your_public_key" SUPABASE_URL="https://xxx.supabase.co" SUPABASE_ANON_KEY="your_anon_key"
```

For pure UI development (without calling `/api/*` upload endpoints):
```bash
npm run dev
```

---

## 5. Deploying to Cloudflare Pages (from GitHub)

1. Push this repository to GitHub.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select your repository.
3. Configure build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add **Environment Variables** (Production & Preview) in Cloudflare Pages Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_IMAGEKIT_URL_ENDPOINT`
   - `VITE_IMAGEKIT_PUBLIC_KEY`
   - `VITE_SITE_URL` (e.g. `https://teamadhigraph.com`)
   - `SUPABASE_URL` (same as `VITE_SUPABASE_URL`)
   - `SUPABASE_ANON_KEY` (same as `VITE_SUPABASE_ANON_KEY`)
   - `IMAGEKIT_PUBLIC_KEY` (same as `VITE_IMAGEKIT_PUBLIC_KEY`)
   - `IMAGEKIT_PRIVATE_KEY` (**Encrypt as Secret** — never exposed to browser)
5. Deploy! Client-side routing is handled automatically by `public/_redirects`, and `/api/imagekit-auth` + `/api/imagekit-delete` deploy automatically from the `functions/` directory.

---

## 6. Daily Studio Workflow (No Code Required)

### Publishing a New Photography Album
1. Log in at `/admin`.
2. Open **Albums → Create New Album**, pick a category, enter title/date, and click **Create Album**.
3. Click **Photos** next to the album, drag-and-drop all photographs, and watch them upload to ImageKit.
4. Click the **Star** icon on your favorite photo to set it as the Album Cover, reorder photos if needed, and ensure the album is set to **Published**.

### Publishing a YouTube Film
1. Open **YouTube Videos** in `/admin`.
2. Paste any YouTube URL (the video ID and thumbnail are extracted automatically).
3. Enter the title and category, then click **Publish Video**.
