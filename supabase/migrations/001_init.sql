-- TEAM ADHIGRAPH: initial schema, RLS and seed data.
-- Run in Supabase Dashboard > SQL Editor (or `supabase db push`).

create extension if not exists pgcrypto;

-- ---------- Admin allow-list ----------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
-- No policies on purpose: only the SQL editor / service role can edit this table.

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Tables ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  cover_image text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text,
  cover_image text,
  event_date date,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  image_url text not null,
  imagekit_file_id text,
  thumbnail_url text,
  width integer,
  height integer,
  alt_text text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  youtube_url text not null,
  youtube_video_id text not null,
  thumbnail_url text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  image_url text,
  imagekit_file_id text,
  description text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  phone text,
  service_type text,
  event_date date,
  message text not null,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value text,
  updated_at timestamptz not null default now()
);

-- ---------- Indexes ----------
create index if not exists idx_categories_order on public.categories (display_order);
create index if not exists idx_albums_category on public.albums (category_id, display_order);
create index if not exists idx_albums_published on public.albums (is_published);
create index if not exists idx_photos_album on public.photos (album_id, display_order);
create index if not exists idx_videos_order on public.videos (display_order);
create index if not exists idx_team_order on public.team_members (display_order);
create index if not exists idx_inquiries_created on public.inquiries (created_at desc);

-- ---------- updated_at trigger ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists trg_settings_touch on public.site_settings;
create trigger trg_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.categories    enable row level security;
alter table public.albums        enable row level security;
alter table public.photos        enable row level security;
alter table public.videos        enable row level security;
alter table public.team_members  enable row level security;
alter table public.inquiries     enable row level security;
alter table public.site_settings enable row level security;

-- Public read: active / published content only
create policy "public read categories" on public.categories for select
  using (is_active or public.is_admin());
create policy "public read albums" on public.albums for select
  using (
    public.is_admin() or
    (is_published and exists (select 1 from public.categories c where c.id = category_id and c.is_active))
  );
create policy "public read photos" on public.photos for select
  using (
    public.is_admin() or
    exists (select 1 from public.albums a where a.id = album_id and a.is_published)
  );
create policy "public read videos" on public.videos for select
  using (is_published or public.is_admin());
create policy "public read team" on public.team_members for select
  using (is_active or public.is_admin());
-- Settings are public by design. Never store secrets in site_settings.
create policy "public read settings" on public.site_settings for select using (true);

-- Admin full access
create policy "admin all categories" on public.categories    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all albums"     on public.albums        for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all photos"     on public.photos        for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all videos"     on public.videos        for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all team"       on public.team_members  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all settings"   on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Inquiries: anyone may submit a valid one; only admins can read or manage
create policy "public submit inquiry" on public.inquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(customer_name) between 1 and 120
    and char_length(email) between 5 and 200 and email like '%_@_%._%'
    and char_length(message) between 1 and 5000
    and (phone is null or char_length(phone) <= 40)
  );
create policy "admin read inquiries"   on public.inquiries for select to authenticated using (public.is_admin());
create policy "admin update inquiries" on public.inquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete inquiries" on public.inquiries for delete to authenticated using (public.is_admin());

-- ---------- Seed data ----------
insert into public.categories (name, slug, description, display_order) values
  ('Wedding Photography', 'wedding-photography', 'Vows, rituals and quiet in-between moments, told as one honest story.', 1),
  ('Birthday Shoots',     'birthday-shoots',     'Candles, laughter and the faces that make the day.', 2),
  ('Baby Shoots',         'baby-shoots',         'Tiny hands, first smiles and the early days worth keeping.', 3),
  ('Event Photography',   'event-photography',   'Celebrations and gatherings, covered without missing a moment.', 4)
on conflict (slug) do nothing;

insert into public.site_settings (setting_key, setting_value) values
  ('hero_headline', 'WE FRAME FEELINGS.'),
  ('hero_description', 'Photography and cinematography for the moments that matter. Beautifully seen. Honestly told.'),
  ('hero_image', ''), ('logo_url', ''),
  ('phone', ''), ('whatsapp', ''), ('email', ''),
  ('facebook_url', ''), ('instagram_url', ''), ('youtube_url', ''),
  ('location', 'Sri Lanka')
on conflict (setting_key) do nothing;

-- ---------- Make yourself an admin ----------
-- 1) Create a user in Supabase > Authentication > Users (email + password).
-- 2) Run (replace the email):
-- insert into public.admin_users (user_id) select id from auth.users where email = 'you@example.com';
