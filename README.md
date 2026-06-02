<div align="center">

# 🥝 Kiwi Community

**An anonymous social platform for Chinese students in New Zealand**

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-a78bfa.svg)](LICENSE)

[**Live Demo →**](https://kiwigua.vercel.app)&nbsp;&nbsp;·&nbsp;&nbsp;[Report a Bug](https://github.com/yourusername/kiwi-community/issues)&nbsp;&nbsp;·&nbsp;&nbsp;[Request a Feature](https://github.com/yourusername/kiwi-community/issues)

<br />

<!-- Replace with an actual screenshot -->
![Kiwi Community Screenshot](https://placehold.co/1200x630/0f0c29/a78bfa?text=Kiwi+Community+Screenshot)

</div>

---

## Overview

Kiwi Community (Kiwi瓜田) is a privacy-first, anonymous community platform built for Chinese students living and studying in New Zealand. Inspired by Reddit, Xiaohongshu, and Discord, it provides a safe space to share experiences — no registration required.

Users get a persistent anonymous identity via browser cookies. The deep-purple glassmorphism UI is designed to feel both modern and intimate.

---

## Features

### Community
- **Zero sign-up** — cookie-based anonymous identity, auto-generated nickname on first visit
- **8 post categories** — Food 🍔, Housing 🏠, Warnings ⚡, Check-ins 📍, Tree Hollow 🌿, Gossip 💬, School 📚, Find Friends 🤝
- **Rich posts** — title, content, and optional image upload (Supabase Storage)
- **Find-a-Friend** — dedicated board for connecting by interests, city, or contact preference
- **Infinite scroll** — smooth feed with skeleton loading and auto-fetch on scroll
- **Hot / Latest sorting** — toggle between trending and chronological feeds
- **Category browsing** — filter posts by any of the 8 categories
- **Full-text search** — search across all posts

### Engagement
- **Like system** — like/unlike posts and individual comments (deduplicated per author)
- **Threaded comments** — floor-numbered comment threads (Bilibili style)
- **Report & moderation** — flag posts for admin review with a reason

### Admin
- **Secured dashboard** — password-protected at `/admin`
- **Visitor analytics** — 7-day area chart, page-distribution donut chart, stat cards (daily / total visitors, top page), country breakdown — powered by [Recharts](https://recharts.org/)
- **Report queue** — grouped by post, one-click dismiss or delete

### Technical
- **PWA** — installable on iOS and Android, standalone display mode
- **Skeleton loading** — PostCard-shaped shimmer placeholders during data fetch
- **Streaming SSR** — Suspense boundaries deliver the page shell instantly while data loads
- **Security headers** — CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy
- **Privacy-first** — `no-referrer` policy; `author_id` is stripped from all client-facing types

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) — App Router, React 19, Turbopack |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) — custom glassmorphism design system |
| Database | [Supabase](https://supabase.com/) — PostgreSQL + Row Level Security |
| Storage | Supabase Storage — image uploads |
| Auth | Cookie-based anonymous identity — no OAuth, no accounts |
| Charts | [Recharts](https://recharts.org/) |
| Icons | [Lucide React](https://lucide.dev/) |
| Deployment | [Vercel](https://vercel.com/) |

---

## Screenshots

| Feed | Post Detail | Admin Dashboard |
|---|---|---|
| ![Feed](https://placehold.co/380x240/0f0c29/a78bfa?text=Feed) | ![Post](https://placehold.co/380x240/0f0c29/34d399?text=Post+Detail) | ![Admin](https://placehold.co/380x240/0f0c29/06b6d4?text=Admin+Dashboard) |

| Find Friends | Mobile PWA | Skeleton Loading |
|---|---|---|
| ![Find Friends](https://placehold.co/380x240/0f0c29/f59e0b?text=Find+Friends) | ![PWA](https://placehold.co/380x240/0f0c29/ec4899?text=Mobile+PWA) | ![Skeleton](https://placehold.co/380x240/0f0c29/7c3aed?text=Skeleton+Loading) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [npm](https://www.npmjs.com/) ≥ 9
- A [Supabase](https://supabase.com/) account (free tier works)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/kiwi-community.git
cd kiwi-community

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
```

### Environment Variables

Open `.env.local` and fill in your values:

| Variable | Description | Where to find |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous / public key | Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key — server-side admin only, never exposed to clients | Dashboard → Settings → API |
| `ADMIN_PASSWORD` | Password to access the `/admin` dashboard | Choose any strong password |

### Database Setup

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard) → **SQL Editor**
2. Paste and run the full contents of [`supabase/schema.sql`](supabase/schema.sql)
3. Go to **Storage** → create a bucket named `post-images` with **Public** access enabled

This creates all tables, indexes, RLS policies, triggers, and optional seed data in one step.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app is ready — post anonymously, no login needed.

---

## Project Structure

```
kiwi-community/
├── src/
│   ├── app/
│   │   ├── admin/                   # Password-protected admin dashboard
│   │   │   ├── page.tsx             # Reports + analytics layout (server)
│   │   │   ├── AnalyticsSection.tsx # Data fetching (server component)
│   │   │   ├── AnalyticsCharts.tsx  # Recharts visualisations (client component)
│   │   │   └── actions.ts           # Admin server actions
│   │   ├── api/
│   │   │   └── track/route.ts       # Page-view tracking endpoint
│   │   ├── category/[slug]/         # Per-category feed
│   │   ├── find-friend/             # Find-a-friend board + form
│   │   ├── hot/                     # Hot posts feed
│   │   ├── new/                     # Create post page
│   │   ├── post/[id]/               # Post detail + threaded comments
│   │   ├── search/                  # Search results
│   │   ├── globals.css              # Global styles + design tokens
│   │   ├── layout.tsx               # Root layout (header, PWA, analytics)
│   │   └── page.tsx                 # Homepage feed
│   ├── components/
│   │   ├── PostFeed.tsx             # Infinite-scroll feed (client)
│   │   ├── PostCard.tsx             # Post card
│   │   ├── PostCardSkeleton.tsx     # Shimmer skeleton placeholders
│   │   ├── CommentSection.tsx       # Threaded comments
│   │   ├── CreatePostForm.tsx       # Post creation form
│   │   ├── FindFriendForm.tsx       # Find-a-friend form
│   │   ├── LikeButton.tsx           # Optimistic like / unlike
│   │   ├── ReportButton.tsx         # Flag post for moderation
│   │   ├── CategoryNav.tsx          # Category filter strip
│   │   ├── Header.tsx               # Site header
│   │   └── RevealOnScroll.tsx       # Scroll-triggered fade-in animation
│   ├── lib/
│   │   ├── actions.ts               # All server actions — posts, comments, likes
│   │   ├── supabase.ts              # Browser-side Supabase client
│   │   ├── supabase-server.ts       # Server + admin Supabase clients
│   │   ├── nicknames.ts             # Anonymous nickname generator
│   │   └── utils.ts                 # Date formatting, text helpers
│   └── types/
│       └── index.ts                 # Shared TypeScript types + category config
├── supabase/
│   └── schema.sql                   # Full DB schema, RLS policies, seed data
├── public/                          # Static assets, service worker
├── .env.local.example               # Environment variable template
├── next.config.ts                   # Security headers, image domains
└── package.json
```

---

## Deployment

### One-click deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/kiwi-community)

1. Click the button above, or import the repo in the [Vercel Dashboard](https://vercel.com/new)
2. Add the four environment variables under **Project Settings → Environment Variables**
3. Deploy — Vercel automatically detects Next.js and configures the build

### CLI deploy

```bash
npm install -g vercel
vercel --prod
```

### Self-hosted

The app is a standard Next.js application and can run anywhere Node.js is available:

```bash
npm run build
npm start          # production server on port 3000
```

---

## Database Schema

```
posts          — id, title, content, category, author_name, image_url, likes_count, comments_count
comments       — id, post_id, content, author_name, floor_number, likes_count
post_likes     — id, post_id, author_id   (UNIQUE — prevents duplicate likes)
comment_likes  — id, comment_id, author_id
reports        — id, post_id, reason, reporter_id
page_views     — id, path, country, city, created_at
```

All tables use PostgreSQL Row Level Security. Anonymous users can read and insert; only the service role key — used exclusively in server-side admin routes — can modify or delete records.

---

## Design System

The UI is built on a custom **deep-purple glassmorphism** design system defined in `globals.css`:

| Token | Value | Usage |
|---|---|---|
| Background | `#0f0c29 → #302b63 → #24243e` | Full-page gradient |
| Primary accent | `#a78bfa` | Interactive elements, charts |
| Secondary accent | `#34d399` | Positive states, gradient logo |
| Tertiary accent | `#06b6d4` | Info states |
| Glass card | `rgba(255,255,255,0.07)` + `backdrop-filter: blur(12px)` | All content cards |
| Skeleton shimmer | Animated `background-position` sweep | Loading placeholders |

---

## Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change.

```bash
# Fork the repo, then:
git checkout -b feat/your-feature
git commit -m "feat: describe your change"
git push origin feat/your-feature
# Open a pull request
```

---

## License

[MIT](LICENSE) © 2025 Gianna Gao

---

<div align="center">
  <sub>Built with ❤️ for the New Zealand Chinese student community</sub>
</div>
