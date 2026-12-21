-- Portfolio CMS Schema & Storage Setup for Supabase
-- Run this script once in your Supabase Dashboard -> SQL Editor.

-- 1. Admin allowlist table
create table if not exists public.portfolio_admins (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;

drop policy if exists "Admins can verify own email" on public.portfolio_admins;
create policy "Admins can verify own email"
  on public.portfolio_admins
  for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Helper function checking whether the current JWT belongs to an allowlisted admin
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.portfolio_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Seed default owner admin email (update or add more rows as needed)
insert into public.portfolio_admins (email)
values ('sivatejajetti@gmail.com')
on conflict (email) do nothing;

-- 2. Section & route visibility settings table
create table if not exists public.portfolio_settings (
  id text primary key default 'default',
  visibility jsonb not null default '{
    "hero": true,
    "projects": true,
    "about": true,
    "skills": true,
    "experience": true,
    "education": true,
    "contact": true,
    "graphify": true,
    "resume": true
  }'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_settings enable row level security;

drop policy if exists "Public can read portfolio settings" on public.portfolio_settings;
create policy "Public can read portfolio settings"
  on public.portfolio_settings
  for select
  using (true);

drop policy if exists "Admins can insert portfolio settings" on public.portfolio_settings;
create policy "Admins can insert portfolio settings"
  on public.portfolio_settings
  for insert
  to authenticated
  with check (public.is_portfolio_admin());

drop policy if exists "Admins can update portfolio settings" on public.portfolio_settings;
create policy "Admins can update portfolio settings"
  on public.portfolio_settings
  for update
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

insert into public.portfolio_settings (id)
values ('default')
on conflict (id) do nothing;

-- 3. Portfolio projects table
create table if not exists public.portfolio_projects (
  id text primary key,
  number text not null,
  title text not null,
  subtitle text not null,
  year text not null,
  category text not null,
  description text not null,
  long_description text not null,
  highlights jsonb not null default '[]'::jsonb,
  architecture text not null default '',
  tech jsonb not null default '[]'::jsonb,
  github text,
  live text,
  image text not null,
  metrics jsonb not null default '[]'::jsonb,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.portfolio_projects enable row level security;

drop policy if exists "Public can read visible projects" on public.portfolio_projects;
create policy "Public can read visible projects"
  on public.portfolio_projects
  for select
  using (visible = true or public.is_portfolio_admin());

drop policy if exists "Admins can insert projects" on public.portfolio_projects;
create policy "Admins can insert projects"
  on public.portfolio_projects
  for insert
  to authenticated
  with check (public.is_portfolio_admin());

drop policy if exists "Admins can update projects" on public.portfolio_projects;
create policy "Admins can update projects"
  on public.portfolio_projects
  for update
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admins can delete projects" on public.portfolio_projects;
create policy "Admins can delete projects"
  on public.portfolio_projects
  for delete
  to authenticated
  using (public.is_portfolio_admin());

-- Seed existing flagship projects
insert into public.portfolio_projects (
  id, number, title, subtitle, year, category, description, long_description,
  highlights, architecture, tech, github, live, image, metrics, visible, sort_order
) values
(
  'vitalme', '01', 'VitalMe', 'AI Fitness Telemetry & Vision Hub', '2026', 'AI + Health Tech',
  'End-to-end fitness telemetry hub syncing Google Fit wearable metrics with Gemini AI coaching and real-time computer vision rep validation.',
  'VitalMe is a comprehensive fitness platform connected with the Google Fit REST API for wearable health metrics. Features include an intelligent Gemini AI health chatbot, sleep and task telemetry dashboards, and an automated computer vision pushup validation system powered by YOLO and MediaPipe.',
  '["Real-time pushup form & rep counting via MediaPipe pose landmarks and YOLO vision pipelines","Wearable step, heart rate, and sleep synchronization via Google Fit REST APIs","Contextual Gemini AI health coaching backed by MongoDB telemetry logs"]'::jsonb,
  'React Client -> Node/Express API -> MongoDB + Google Fit OAuth + Gemini & MediaPipe',
  '["React","Node.js","MongoDB","Google Fit API","Gemini AI","MediaPipe"]'::jsonb,
  'https://github.com/mrsivateja/VitalMe', 'https://vitalme.vercel.app', '/vitalme.png',
  '[{"label":"Status","value":"Deployed"},{"label":"Vision","value":"MediaPipe + YOLO"},{"label":"Stack","value":"MERN + Gemini"}]'::jsonb,
  true, 0
),
(
  'mrcypher', '02', 'Mr.Cypher', 'Interactive Cryptography & Security Sandbox', '2026', 'Security + Tooling',
  'Browser-based cryptography playground and ethical hacking sandbox simulating classical ciphers, AES/DES pipelines, and interactive cracking challenges.',
  'Mr.Cypher is an interactive cryptographic tool that visualizes encoding, decoding, and crack-simulation processes. It supports classical algorithms like Caesar, Vigenère, and Playfair alongside modern standards (AES, DES) and key hash functions (MD5, SHA-256), complete with a virtual console.',
  '["Step-by-step cipher visualization across Caesar, Vigenère, Playfair, AES, and DES","Built-in hash generator and verification suite for MD5 and SHA-256","Interactive virtual terminal console for timed ethical cracking exercises"]'::jsonb,
  'TypeScript SPA -> Client-side CryptoJS Engine -> Virtual Console State Machine',
  '["React","TypeScript","Tailwind CSS","CryptoJS","Framer Motion"]'::jsonb,
  'https://github.com/sivatejajetti/Mr.Cypher', 'https://mrcypher.vercel.app', '/mrcypher.png',
  '[{"label":"Status","value":"Deployed"},{"label":"Ciphers","value":"Classical + AES/DES"},{"label":"Runtime","value":"100% Client-Side"}]'::jsonb,
  true, 1
),
(
  'college360', '03', 'College360', 'Geofenced University ERP & Campus AI', '2025', 'Full Stack ERP',
  'AI-powered academic operations ERP platform featuring coordinate-verified geofencing classroom attendance, RBAC, and campus assistance.',
  'College360 is a university operations ERP platform built to digitize academic processes. It implements multi-tenant Role-Based Access Control, coordinate-verified geofencing classroom attendance, digital academic ID generation, and an automated Gemini AI student support assistant.',
  '["Multi-role RBAC separating student, faculty, and administrative operations","Geofenced coordinate verification preventing proxy classroom attendance","Interactive attendance trend charts with Recharts and Gemini campus assistant"]'::jsonb,
  'React + Recharts UI -> Node.js REST Services -> SQLite3 + Geofence Validator + Gemini AI',
  '["React","Node.js","SQLite3","Gemini AI","Recharts","Framer Motion"]'::jsonb,
  'https://github.com/sandeep2409-gitch/college360', null, '/college360.png',
  '[{"label":"Domain","value":"Campus ERP"},{"label":"Auth","value":"Multi-Tenant RBAC"},{"label":"Database","value":"SQLite3"}]'::jsonb,
  true, 2
),
(
  'farmdirect', '04', 'Farm Direct', 'D2C Agriculture Portal & Crop Vision', '2025', 'Next.js + Computer Vision',
  'Direct-to-consumer agriculture marketplace combining YOLO11 crop grading, voice-driven navigation, and KisanGPT routed via NVIDIA NIM.',
  'Farm Direct is a Next.js 15 agriculture portal enabling direct farmer-to-consumer sales. It integrates a voice command interface, YOLO11-based crop health and grading analysis, a KisanGPT assistant routed via NVIDIA NIM, and local SQLite persistence.',
  '["Automated crop quality grading and bounding-box inspection via custom YOLO11","Voice-first agricultural storefront tailored for accessible field usage","KisanGPT agronomy assistant powered by LLM inference on NVIDIA NIM"]'::jsonb,
  'Next.js 15 App Router (React 19) -> YOLO11 Vision + NVIDIA NIM LLM -> SQLite',
  '["Next.js 15","React 19","YOLO11","NVIDIA NIM","SQLite","Tailwind CSS"]'::jsonb,
  'https://github.com/sivatejajetti/FarmDirect', 'https://tejafarmdirect.vercel.app', '/farmdirect.png',
  '[{"label":"Status","value":"Deployed"},{"label":"Vision","value":"YOLO11 Grading"},{"label":"LLM","value":"NVIDIA NIM"}]'::jsonb,
  true, 3
)
on conflict (id) do nothing;

-- 4. Public storage bucket for project imagery
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can read portfolio images" on storage.objects;
create policy "Public can read portfolio images"
  on storage.objects
  for select
  using (bucket_id = 'portfolio-images');

drop policy if exists "Admins can upload portfolio images" on storage.objects;
create policy "Admins can upload portfolio images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Admins can update portfolio images" on storage.objects;
create policy "Admins can update portfolio images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-images' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-images' and public.is_portfolio_admin());

drop policy if exists "Admins can delete portfolio images" on storage.objects;
create policy "Admins can delete portfolio images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-images' and public.is_portfolio_admin());
