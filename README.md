# AI Creative Studio

**Tagline:** *Create Anything with AI*

AI Creative Studio is a full-stack, production-ready AI content generation SaaS platform built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Auth.js, Google Gemini, Google Imagen, Google Veo, OpenAI, and Cloudinary.

---

## Features

- **Public Marketing Landing Page**: Hero showcase, 6 studio capabilities, image & video showcases, pricing plans, interactive FAQ, and dark/light theme support.
- **Authentication**: Email & password registration/login, Google OAuth, forgot/reset password, email verification, and protected dashboard routes.
- **6 Specialized Creative Studios**:
  - **AI Image Generator** (16 styles, 5 aspect ratios, seed, creativity slider, reference upload, Gemini prompt enhancement)
  - **AI Video Generator** (Google Veo text-to-video & image-to-video with camera movement presets & async polling)
  - **AI Poster Maker** (12 poster categories + interactive editable text-overlay workflow)
  - **AI Ad Creator** (7 platforms, copy variations, CTAs, hashtags, visual creative)
  - **Social Media Studio** (captions, multi-language support, 3-day content calendar draft, visuals)
  - **Product Marketing Studio** (product photo upload, lifestyle visuals, sales captions)
- **AI Prompt Enhancer**: 9-part structured prompt breakdown with direct handoff to Image/Video Generators.
- **My Creations, Favorites & Templates**: Searchable, filterable, paginated gallery with full-screen preview modal and 10 template categories.
- **Atomic Credit System & Billing**: Transactional credit reservations, automatic refunds on provider failure, transaction ledger, and subscription plans.
- **Admin Panel**: Role-guarded user management, credit adjustments, provider health status, model toggles, and failure logs.

---

## 1. Installation

```bash
pnpm install
```

---

## 2. Environment Setup

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Random 32+ character secret (`openssl rand -base64 32`)
- `NEXT_PUBLIC_APP_URL` / `AUTH_URL` — Base URL (e.g. `http://localhost:3000`)

Optional / Provider variables:
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google OAuth
- `GEMINI_API_KEY` — Google Gemini API key (Prompt Enhancer & Copywriting)
- `IMAGE_PROVIDER_API_KEY` — Google Imagen API key (falls back to `GEMINI_API_KEY` if unset)
- `VIDEO_PROVIDER_API_KEY` — Google Veo video generation API key
- `OPENAI_API_KEY` — Optional OpenAI provider (`gpt-4o-mini`, `gpt-image-1`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Asset storage

---

## 3. Database Configuration & Prisma Migrations

1. Ensure PostgreSQL is running and `DATABASE_URL` is set in `.env`.
2. Generate Prisma Client and push/migrate the schema:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init
```

3. Seed default AI providers, models, templates, and admin account:

```bash
pnpm run db:seed
```

*(Default seeded admin email: `admin@aicreativestudio.app` / password: `AdminStudio123!` — change immediately in production.)*

---

## 4. AI Provider Setup

AI Creative Studio uses a server-side provider abstraction (`src/lib/ai/`). Keys are never exposed to client components. If a provider key is not configured, the corresponding studio cleanly reports that the feature is unavailable rather than simulating fake output.

---

## 5. Authentication Configuration

Auth.js v5 (`src/lib/auth.ts`) supports Credentials (email + bcryptjs password) and Google OAuth. Set `AUTH_SECRET`, `AUTH_URL`, and optionally `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.

---

## 6. Local Development

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 7. Production Build & Railway Deployment

1. Create a new Railway project and attach a **PostgreSQL** service.
2. Connect your Git repository to Railway.
3. Configure environment variables in Railway (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and your AI/Cloudinary keys).
4. Railway uses `railway.json` to run `pnpm install && pnpm exec prisma generate && pnpm run build` and starts with `pnpm exec prisma db push && pnpm start`.
5. Run `pnpm run db:seed` once via Railway CLI or one-off shell to populate initial templates and models.
