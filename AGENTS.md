# AGENTS.md — Quran Daily Journal

> **Read this file completely before starting any task.**
> This is the single source of truth for architecture, conventions, and agent boundaries.

---

## Project Overview

**Quran Daily Journal** — "Satu Ayat, Satu Cerita Hidupmu"

A mobile-first Next.js web app for Gen Z & young Muslim adults (16–28 yo). Core loop: receive one Quranic verse daily → read short tafsir → listen to audio → write personal reflection → optionally share to community feed. Builds sustained Quran engagement through habit tracking, streaks, and social features.

- **Hackathon:** Quran Foundation Hackathon 2026 | Deadline: May 20, 2026
- **Stack:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma + PostgreSQL
- **Deployment:** Vercel (frontend + API Routes as serverless functions)
- **Database:** Vercel Postgres (via Prisma)
- **External API:** Quran Foundation API — https://api-docs.quran.foundation/

---

## Monorepo Structure

```
quran-daily-journal/
├── AGENTS.md                        ← This file (always read first)
├── README.md
├── package.json                     ← Root: workspaces config
├── turbo.json                       ← Turborepo pipeline config
├── .env                             ← Root env (gitignored)
├── .env.example                     ← Committed env template
│
├── apps/
│   └── web/                         ← Next.js 15 fullstack app
│       ├── package.json
│       ├── next.config.ts
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       ├── prisma/
│       │   ├── schema.prisma        ← Database schema
│       │   └── migrations/
│       ├── public/
│       │   ├── manifest.json        ← PWA manifest
│       │   └── icons/
│       └── src/
│           ├── app/                 ← Next.js App Router
│           │   ├── layout.tsx       ← Root layout (providers, fonts)
│           │   ├── page.tsx         ← Landing page (public)
│           │   ├── (auth)/
│           │   │   ├── login/page.tsx
│           │   │   └── callback/page.tsx   ← OAuth2 callback handler
│           │   ├── (app)/           ← Protected routes (requires auth)
│           │   │   ├── layout.tsx   ← App shell + bottom nav
│           │   │   ├── dashboard/page.tsx
│           │   │   ├── komunitas/page.tsx
│           │   │   ├── jurnal/page.tsx
│           │   │   ├── koleksi/page.tsx
│           │   │   └── profil/page.tsx
│           │   └── api/             ← API Routes (serverless functions)
│           │       ├── auth/
│           │       │   ├── login/route.ts       ← Initiate OAuth2 PKCE
│           │       │   ├── callback/route.ts    ← Exchange code → token
│           │       │   ├── refresh/route.ts     ← Refresh access token
│           │       │   └── logout/route.ts      ← Clear session
│           │       ├── quran/
│           │       │   ├── verse/route.ts       ← Proxy + cache verse data
│           │       │   ├── tafsir/route.ts      ← Proxy tafsir (lazy)
│           │       │   └── audio/route.ts       ← Proxy audio URL
│           │       ├── user/
│           │       │   ├── preferences/route.ts ← GET/PUT user prefs
│           │       │   ├── streak/route.ts      ← GET streak + POST activity
│           │       │   └── goals/route.ts       ← GET/PUT daily goals
│           │       ├── reflections/
│           │       │   ├── route.ts             ← POST new reflection
│           │       │   └── [id]/route.ts        ← GET/PATCH/DELETE
│           │       ├── feed/
│           │       │   └── route.ts             ← GET community feed
│           │       ├── bookmarks/
│           │       │   └── route.ts             ← GET/POST/DELETE bookmark
│           │       ├── collections/
│           │       │   ├── route.ts             ← GET/POST collections
│           │       │   └── [id]/route.ts        ← PUT/DELETE + add verses
│           │       └── notifications/
│           │           └── route.ts             ← GET/PUT reminder settings
│           ├── components/
│           │   ├── ui/              ← Primitive components
│           │   │   ├── Button.tsx
│           │   │   ├── Card.tsx
│           │   │   ├── Badge.tsx
│           │   │   ├── Skeleton.tsx
│           │   │   ├── Toast.tsx
│           │   │   └── BottomNav.tsx
│           │   ├── verse/
│           │   │   ├── VerseCard.tsx
│           │   │   ├── TafsirAccordion.tsx
│           │   │   └── AudioPlayer.tsx
│           │   ├── reflection/
│           │   │   ├── ReflectionEditor.tsx
│           │   │   └── ReflectionCard.tsx
│           │   ├── streak/
│           │   │   ├── StreakBar.tsx
│           │   │   ├── StreakBadge.tsx
│           │   │   └── MilestoneModal.tsx
│           │   ├── feed/
│           │   │   ├── CommunityFeed.tsx
│           │   │   ├── FeedCard.tsx
│           │   │   └── HeartButton.tsx
│           │   ├── collection/
│           │   │   ├── CollectionList.tsx
│           │   │   └── CollectionCard.tsx
│           │   └── share/
│           │       ├── ShareCardGenerator.tsx
│           │       └── ShareModal.tsx
│           ├── hooks/
│           │   ├── useAuth.ts
│           │   ├── useDailyVerse.ts
│           │   ├── useReflection.ts
│           │   ├── useStreak.ts
│           │   ├── useFeed.ts
│           │   ├── useBookmarks.ts
│           │   └── useGoals.ts
│           ├── lib/
│           │   ├── prisma.ts        ← Prisma client singleton
│           │   ├── session.ts       ← Iron Session helpers (httpOnly cookie)
│           │   ├── quran-api.ts     ← Quran Foundation API client (server-side)
│           │   ├── cache.ts         ← Verse cache helpers (Redis/KV or in-memory)
│           │   └── theme-schedule.ts ← Daily verse theme rotation
│           ├── store/
│           │   ├── authStore.ts     ← Zustand: auth state (memory only)
│           │   └── uiStore.ts       ← Zustand: UI state (toasts, modals)
│           └── types/
│               ├── verse.ts
│               ├── post.ts
│               ├── user.ts
│               └── api.ts
│
└── packages/
    └── shared/                      ← Shared types/utils between apps
        ├── package.json
        └── src/
            ├── types.ts             ← Shared TypeScript interfaces
            └── constants.ts         ← Shared constants (theme schedule, etc.)
```

---

## Database Schema (Prisma)

File: `apps/web/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String   @id @default(cuid())
  quranUserId   String   @unique   // ID from Quran Foundation
  email         String?  @unique
  displayName   String?
  avatarInitial String?  @default("U")
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  preferences   UserPreferences?
  reflections   Reflection[]
  bookmarks     Bookmark[]
  collections   Collection[]
  sessions      Session[]
}

model Session {
  id           String   @id @default(cuid())
  userId       String
  accessToken  String   // encrypted
  refreshToken String?  // encrypted
  expiresAt    DateTime
  createdAt    DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model UserPreferences {
  id               String   @id @default(cuid())
  userId           String   @unique
  preferredQariId  Int      @default(7)     // Mishary Rashid
  reminderEnabled  Boolean  @default(false)
  reminderTime     String?  @default("08:00") // HH:mm format
  favoriteThemes   String[] @default([])
  dailyGoalType    String   @default("reflection") // "reflection" | "reading"
  dailyGoalTarget  Int      @default(1)
  darkMode         Boolean  @default(false)
  language         String   @default("id")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Reflection {
  id          String   @id @default(cuid())
  userId      String
  verseKey    String   // e.g. "13:28"
  chapterNum  Int
  verseNum    Int
  body        String   @db.Text
  isPublic    Boolean  @default(false)
  quranPostId String?  // ID from Quran Foundation Posts API (if public)
  theme       String?  // e.g. "Ketenangan"
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
  @@index([verseKey])
}

model Bookmark {
  id         String   @id @default(cuid())
  userId     String
  verseKey   String
  chapterNum Int
  verseNum   Int
  createdAt  DateTime @default(now())

  user        User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  collections CollectionVerse[]

  @@unique([userId, verseKey])
  @@index([userId])
}

model Collection {
  id        String   @id @default(cuid())
  userId    String
  name      String
  emoji     String   @default("📖")
  isDefault Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user   User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  verses CollectionVerse[]

  @@index([userId])
}

model CollectionVerse {
  id           String   @id @default(cuid())
  collectionId String
  bookmarkId   String
  addedAt      DateTime @default(now())

  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  bookmark   Bookmark   @relation(fields: [bookmarkId], references: [id], onDelete: Cascade)

  @@unique([collectionId, bookmarkId])
}

model VerseCache {
  verseKey    String   @id        // e.g. "13:28"
  arabicText  String   @db.Text
  translation String   @db.Text
  tafsirText  String?  @db.Text
  audioUrl    String?
  cachedAt    DateTime @default(now())
  expiresAt   DateTime
}
```

---

## API Routes Architecture

### Auth Flow (OAuth2 PKCE — server-side)

```
Browser                Next.js API Route          Quran Foundation
   |                         |                          |
   |── GET /api/auth/login ──>|                          |
   |                    generate code_verifier           |
   |                    store in httpOnly cookie         |
   |<── redirect to QF OAuth ─|                          |
   |                                                     |
   |──────────── OAuth consent ─────────────────────────>|
   |<─────────── redirect with ?code= ──────────────────|
   |                         |                          |
   |── GET /api/auth/callback?code= ──>|                |
   |                    POST /oauth/token ──────────────>|
   |                    <── access_token + refresh_token |
   |                    store tokens in DB (encrypted)   |
   |                    set iron-session cookie          |
   |<── redirect to /dashboard ──|                      |
```

**Rule:** Tokens NEVER reach the browser. They live in the database, accessed via iron-session cookie.

### Route Responsibilities

| Route | Method | Auth Required | Description |
|-------|--------|---------------|-------------|
| `/api/auth/login` | GET | No | Start OAuth2 PKCE, set verifier cookie |
| `/api/auth/callback` | GET | No | Exchange code, store token, set session |
| `/api/auth/logout` | POST | Yes | Clear session + DB tokens |
| `/api/auth/refresh` | POST | Yes | Refresh expired access token |
| `/api/quran/verse` | GET | No | Fetch+cache today's verse (public) |
| `/api/quran/tafsir` | GET | No | Fetch tafsir by verse_key (lazy) |
| `/api/quran/audio` | GET | No | Fetch audio URL by verse_key + qari |
| `/api/user/preferences` | GET/PUT | Yes | Read/update user preferences |
| `/api/user/streak` | GET | Yes | Get streak from Quran Foundation |
| `/api/user/streak` | POST | Yes | Post activity day (after reflection save) |
| `/api/user/goals` | GET/PUT | Yes | Today's goal progress |
| `/api/reflections` | GET | Yes | List user's past reflections |
| `/api/reflections` | POST | Yes | Create reflection (saves to DB + optionally Quran Foundation) |
| `/api/reflections/[id]` | PATCH/DELETE | Yes | Update/delete reflection |
| `/api/feed` | GET | No | Community feed from Quran Foundation |
| `/api/bookmarks` | GET/POST/DELETE | Yes | Manage bookmarks (DB + Quran Foundation) |
| `/api/collections` | GET/POST | Yes | List/create collections |
| `/api/collections/[id]` | PUT/DELETE | Yes | Update/delete + add verses |
| `/api/notifications` | GET/PUT | Yes | Reminder time + enabled toggle |

---

## Quran Foundation API Integration

### Server-Side Client

All Quran Foundation API calls happen **server-side only** (in API Routes or Server Components). Never call QF API from the browser.

File: `apps/web/src/lib/quran-api.ts`

```typescript
const QF_BASE = 'https://api.quran.foundation';

// For Content APIs (client_credentials)
export const qfContentClient = async (endpoint: string) => {
  const res = await fetch(`${QF_BASE}${endpoint}`, {
    headers: {
      'x-client-id': process.env.QF_CLIENT_ID!,
    },
    next: { revalidate: 3600 }, // Next.js fetch cache 1hr
  });
  if (!res.ok) throw new Error(`QF API error: ${res.status}`);
  return res.json();
};

// For User APIs (requires user's access token)
export const qfUserClient = async (endpoint: string, token: string, options: RequestInit = {}) => {
  const res = await fetch(`${QF_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': token,
      'x-client-id': process.env.QF_CLIENT_ID!,
      ...options.headers,
    },
  });
  if (!res.ok) throw new Error(`QF User API error: ${res.status}`);
  return res.json();
};
```

### Content APIs

| API | Endpoint | Cache Strategy |
|-----|----------|----------------|
| Verses | `GET /content/api/v4/verses/by_chapter/{id}` | DB cache 24hr (VerseCache table) |
| Translation ID | `GET /content/api/v4/quran/translations/33` | DB cache 7 days |
| Tafsir | `GET /content/api/v4/quran/tafsirs/164` | DB cache 7 days (lazy, on accordion open) |
| Audio | `GET /content/api/v4/recitations/7/by_chapter/{id}` | Return URL only, no cache needed |
| Posts Feed | `GET /quran-reflect/v1/posts/feed` | No cache (real-time) |

### User APIs (Proxied via our API Routes)

| API | Endpoint | Notes |
|-----|----------|-------|
| Post Reflection | `POST /quran-reflect/v1/posts` | Called only if user toggles "Komunitas" |
| Bookmarks | `POST /api/v1/bookmarks` | Mirror in our DB too |
| Collections | `POST /api/v1/collections` | Mirror in our DB too |
| Streak | `GET /api/v1/streaks` | Proxy directly, no caching |
| Activity Days | `POST /api/v1/activity-days` | Called after reflection save |
| Goals | `GET /api/v1/goals/today` | Proxy directly |

---

## Caching Strategy

### Verse Cache (DB-backed)

```typescript
// lib/cache.ts
export async function getCachedVerse(verseKey: string) {
  const cached = await prisma.verseCache.findUnique({
    where: { verseKey },
  });
  if (cached && cached.expiresAt > new Date()) return cached;
  return null;
}

export async function setCachedVerse(verseKey: string, data: VerseData) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7-day cache
  return prisma.verseCache.upsert({
    where: { verseKey },
    update: { ...data, cachedAt: new Date(), expiresAt },
    create: { verseKey, ...data, expiresAt },
  });
}
```

### Next.js Fetch Cache

- Static verse data: `next: { revalidate: 86400 }` (24hr)
- User-specific data: `cache: 'no-store'`
- Feed: `next: { revalidate: 60 }` (1 minute)

---

## Session Management (iron-session)

```typescript
// lib/session.ts
import { getIronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

export interface AppSession {
  userId: string;
  sessionId: string; // references Session table in DB
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!, // min 32 chars
  cookieName: 'qdj_session',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
};

export async function getSession() {
  const session = await getIronSession<AppSession>(
    await cookies(),
    sessionOptions
  );
  return session;
}

export async function requireSession() {
  const session = await getSession();
  if (!session.userId) {
    return null; // caller handles redirect
  }
  return session;
}

// Get user's QF access token from DB (never exposed to browser)
export async function getUserToken(sessionId: string): Promise<string> {
  const dbSession = await prisma.session.findUnique({
    where: { id: sessionId },
  });
  if (!dbSession || dbSession.expiresAt < new Date()) {
    throw new Error('Session expired');
  }
  return decrypt(dbSession.accessToken); // use AES-256 or similar
}
```

---

## Daily Verse Theme Schedule

File: `apps/web/src/lib/theme-schedule.ts`

```typescript
export const THEMES = [
  { name: 'Tujuan Hidup', chapter: 51, emoji: '🌟' }, // Sunday
  { name: 'Syukur',       chapter: 55, emoji: '🌸' }, // Monday
  { name: 'Sabar',        chapter: 2,  emoji: '🌊' }, // Tuesday
  { name: 'Tawakkal',     chapter: 65, emoji: '🕊️' }, // Wednesday
  { name: 'Ketenangan',   chapter: 13, emoji: '☁️' }, // Thursday
  { name: 'Rezeki',       chapter: 62, emoji: '✨' }, // Friday
  { name: 'Keluarga',     chapter: 31, emoji: '🏡' }, // Saturday
] as const;

export type Theme = typeof THEMES[number];

export function getTodayTheme(): Theme {
  return THEMES[new Date().getDay()]; // 0 = Sunday
}

export function getVerseKeyForToday(chapterNum: number): string {
  // Pick verse based on day-of-year for variety within the chapter
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  // Will be mapped to actual verse in verse API route
  return `${chapterNum}:${(dayOfYear % 10) + 1}`;
}
```

---

## Environment Variables

### Root `.env` (gitignored)

```env
# Database
DATABASE_URL="postgresql://..."

# Quran Foundation OAuth2
QF_CLIENT_ID="your_client_id"
QF_CLIENT_SECRET="your_client_secret"
QF_AUTH_URL="https://auth.qurancdn.com/oauth/authorize"
QF_TOKEN_URL="https://auth.qurancdn.com/oauth/token"

# Session
SESSION_SECRET="at_least_32_chars_random_string_here"
ENCRYPTION_KEY="32_char_key_for_token_encryption_here"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
QF_REDIRECT_URI="http://localhost:3000/api/auth/callback"

# Optional: Vercel KV for faster caching
KV_URL=""
KV_REST_API_URL=""
KV_REST_API_TOKEN=""
```

### `.env.example` (committed)

Same keys, empty values. Always keep in sync with `.env`.

---

## Notification/Reminder System

Since we can't do true push without a service worker + VAPID setup (complex), implement a pragmatic solution:

**Phase 1 (Hackathon MVP):** Store `reminderTime` in `UserPreferences`. On app open, check if today's reminder time has passed and show an in-app nudge banner: "Kamu belum menulis refleksi hari ini! 🌟"

**Phase 2 (Post-hackathon):** PWA push notifications via Web Push API + VAPID keys.

```typescript
// In (app)/layout.tsx — show reminder nudge
async function ReminderNudge() {
  const session = await requireSession();
  if (!session) return null;
  const prefs = await prisma.userPreferences.findUnique({
    where: { userId: session.userId }
  });
  // Check if reflection written today
  const today = new Date(); today.setHours(0,0,0,0);
  const todayReflection = await prisma.reflection.findFirst({
    where: { userId: session.userId, createdAt: { gte: today } }
  });
  if (!todayReflection && prefs?.reminderEnabled) {
    return <ReminderBanner time={prefs.reminderTime} />;
  }
  return null;
}
```

---

## UI/UX Design System

### Palette (Tailwind config)

```typescript
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: '#1D9E75',
        light: '#E1F5EE',
        dark: '#0F6E56',
      },
    },
    fontFamily: {
      sans: ['Plus Jakarta Sans', 'sans-serif'],
      arabic: ['Amiri', 'Noto Naskh Arabic', 'serif'],
    },
  }
}
```

### Mobile-First Rules
- All touch targets: minimum `44x44px` (`min-h-11 min-w-11`)
- Bottom navigation: `fixed bottom-0`, `pb-safe` (safe-area-inset)
- Font: minimum `text-sm` (14px) for body, `text-base` (16px) for inputs
- No horizontal scroll at `min-width: 360px`
- Test every component at 360px, 390px, 428px

### Arabic Text Component

```tsx
// Always use this pattern for Arabic text:
<p
  dir="rtl"
  lang="ar"
  className="font-arabic text-2xl leading-loose text-right"
>
  {arabicText}
</p>
```

### Loading States
- Every async component: `<Skeleton />` with matching shape
- Never render empty white screen

### Error States
- Network: retry button + "Gagal memuat. Coba lagi."
- Auth expired: redirect to `/login` with toast "Sesi habis, silakan login lagi"
- API: `<Toast>` bottom-center, auto-dismiss 3s

---

## Server vs Client Components

| Component Type | Rendering | When to Use |
|----------------|-----------|-------------|
| Page (`page.tsx`) | Server | Data fetching, SEO |
| Layout (`layout.tsx`) | Server | Shared UI, auth check |
| Interactive UI | Client (`'use client'`) | Inputs, animations, state |
| API calls | Server only | Via API Routes |

**Rule:** Never call Quran Foundation API from Client Components. Always go through our `/api/` routes.

---

## Key Implementation Patterns

### Protected API Route Template

```typescript
// apps/web/src/app/api/reflections/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireSession, getUserToken } from '@/lib/session';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { verseKey, body, isPublic } = await req.json();

  // 1. Validate input
  if (!body || body.length < 10 || body.length > 500) {
    return NextResponse.json({ error: 'Invalid reflection' }, { status: 400 });
  }

  // 2. Save to our DB
  const reflection = await prisma.reflection.create({
    data: {
      userId: session.userId,
      verseKey,
      chapterNum: parseInt(verseKey.split(':')[0]),
      verseNum: parseInt(verseKey.split(':')[1]),
      body,
      isPublic,
    },
  });

  // 3. If public: also post to Quran Foundation
  if (isPublic) {
    const token = await getUserToken(session.sessionId);
    const qfPost = await qfUserClient('/quran-reflect/v1/posts', token, {
      method: 'POST',
      body: JSON.stringify({ body, verse_key: verseKey, visibility: 'public' }),
    });
    await prisma.reflection.update({
      where: { id: reflection.id },
      data: { quranPostId: qfPost.id },
    });
  }

  // 4. Mark activity day (always, regardless of public/private)
  try {
    const token = await getUserToken(session.sessionId);
    await qfUserClient('/api/v1/activity-days', token, {
      method: 'POST',
      body: JSON.stringify({
        date: new Date().toISOString().split('T')[0],
        seconds_read: 120,
      }),
    });
  } catch (e) {
    // Non-fatal: don't fail the whole request if activity day fails
    console.error('Activity day error:', e);
  }

  return NextResponse.json(reflection, { status: 201 });
}
```

### Verse Cache Route Template

```typescript
// apps/web/src/app/api/quran/verse/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getCachedVerse, setCachedVerse } from '@/lib/cache';
import { qfContentClient } from '@/lib/quran-api';
import { getTodayTheme, getVerseKeyForToday } from '@/lib/theme-schedule';

export async function GET(req: NextRequest) {
  const theme = getTodayTheme();
  const verseKey = getVerseKeyForToday(theme.chapter);

  // 1. Check DB cache
  const cached = await getCachedVerse(verseKey);
  if (cached) return NextResponse.json(cached);

  // 2. Fetch from Quran Foundation
  const [verseData, translationData] = await Promise.all([
    qfContentClient(`/content/api/v4/verses/by_chapter/${theme.chapter}?fields=text_uthmani,verse_key`),
    qfContentClient(`/content/api/v4/quran/translations/33?verse_key=${verseKey}`),
  ]);

  const result = {
    verseKey,
    arabicText: verseData.verses?.[0]?.text_uthmani,
    translation: translationData.translations?.[0]?.text,
    theme: theme.name,
    themeEmoji: theme.emoji,
  };

  // 3. Cache to DB
  await setCachedVerse(verseKey, result);

  return NextResponse.json(result);
}
```

---

## Performance Requirements

- Lighthouse mobile score ≥ 85
- First Contentful Paint < 2s on 3G
- Verse data: always served from DB cache (< 100ms)
- Audio: never preload — return URL only, browser loads on play
- Tafsir: only fetched when accordion first opened
- Use `React.lazy()` + `Suspense` for heavy client components
- Images: WebP only, next/image for optimization

---

## Testing Checklist (Before Submit)

### Auth
- [ ] OAuth login completes and sets session cookie
- [ ] Token never appears in browser localStorage or URL
- [ ] Expired session redirects to login cleanly
- [ ] Logout clears DB session + cookie

### Core Features
- [ ] Daily verse loads < 2s (from DB cache after first load)
- [ ] Arabic text displays correctly (RTL, Amiri font)
- [ ] Tafsir accordion lazy-loads on first open
- [ ] Audio plays from correct URL
- [ ] Reflection saves to DB with correct verse_key
- [ ] Activity Day POST fires after every reflection save
- [ ] Streak counter updates after reflection save
- [ ] Public toggle sends reflection to Quran Foundation feed
- [ ] Bookmark saves to DB + Quran Foundation
- [ ] Community feed loads public reflections
- [ ] Share card exports as PNG (1:1 and 9:16)
- [ ] Journal archive shows past reflections grouped by month

### Mobile
- [ ] All pages work at 360px width — zero horizontal scroll
- [ ] Bottom nav safe-area padding on iOS
- [ ] Touch targets all ≥ 44px
- [ ] Input font-size ≥ 16px (no iOS zoom)
- [ ] Dark mode renders correctly on all pages

### Performance
- [ ] Lighthouse mobile score ≥ 85
- [ ] No raw fetch calls in Client Components

---

## Submission Checklist

- [ ] Demo URL accessible without registration (guest demo mode)
- [ ] GitHub repo public with clear README
- [ ] Video demo 2–3 minutes
- [ ] All 11 API endpoints documented in README
- [ ] Screenshots: mobile (390px) and desktop

---

## Codex Agent Rules

Every agent MUST follow these rules without exception:

1. **Read AGENTS.md first** before writing any code
2. **No raw fetch in Client Components** — all API calls go through our `/api/` routes
3. **Tokens stay server-side** — never in localStorage, sessionStorage, or client state
4. **Always handle loading + error states** — Skeleton on load, Toast on error
5. **Arabic text** — always `dir="rtl"` and `lang="ar"`, always `font-arabic`
6. **Mobile-first** — every component tested at 360px
7. **Reflection save chain is sacred** — POST reflection → POST activity-day → refresh streak. Never skip step 2 or 3
8. **Privacy default = private** — `isPublic: false` is the default, Komunitas toggle is opt-in
9. **Commit format** — `feat(scope): description` or `fix(scope): description`
10. **Before any PR** — `npm run build` must pass with zero TypeScript errors and zero ESLint errors

---

## Sub-Agent Task Breakdown

```
Agent A — Foundation (must complete first, unblocks all others)
  Files: prisma/schema.prisma, src/lib/prisma.ts, src/lib/session.ts,
         src/lib/quran-api.ts, src/lib/cache.ts, src/lib/theme-schedule.ts,
         packages/shared/src/types.ts, packages/shared/src/constants.ts
  Task: DB schema + migrations, server-side clients, session helpers, shared types

Agent B — Auth (depends on A)
  Files: src/app/api/auth/**, src/app/(auth)/**, src/store/authStore.ts,
         src/hooks/useAuth.ts, src/app/page.tsx (landing)
  Task: OAuth2 PKCE flow, session management, landing page, demo guest mode

Agent C — Verse UI (depends on A)
  Files: src/app/api/quran/**, src/components/verse/**,
         src/hooks/useDailyVerse.ts
  Task: Verse/Tafsir/Audio API routes + VerseCard + TafsirAccordion + AudioPlayer

Agent D — Reflection & Streak (depends on A)
  Files: src/app/api/reflections/**, src/app/api/user/streak/**,
         src/components/reflection/**, src/components/streak/**,
         src/hooks/useReflection.ts, src/hooks/useStreak.ts
  Task: Reflection API route + editor + streak bar + milestone modal

Agent E — Community Feed (depends on B + C + D)
  Files: src/app/api/feed/**, src/app/(app)/komunitas/**,
         src/components/feed/**, src/hooks/useFeed.ts
  Task: Feed API route + community page + FeedCard + HeartButton

Agent F — Collections & Journal (depends on B + D)
  Files: src/app/api/bookmarks/**, src/app/api/collections/**,
         src/app/(app)/koleksi/**, src/app/(app)/jurnal/**,
         src/components/collection/**, src/hooks/useBookmarks.ts
  Task: Bookmarks/Collections API routes + pages

Agent G — Share, Notifications & Polish (depends on B + C)
  Files: src/app/api/notifications/**, src/app/api/user/preferences/**,
         src/components/share/**, src/utils/shareCard.ts,
         src/app/(app)/profil/**, src/app/(app)/layout.tsx (reminder nudge)
  Task: Share card generator + preferences API + reminder nudge + dark mode + animations
```

**Execution order:**
```
[A] → [B, C, D] (parallel) → [E, F, G] (parallel) → Integration PR
```