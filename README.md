# NYTECH AI Marketing Agent

A secure, AI-powered marketing operations SaaS for companies to manage brand intelligence, content generation, campaign planning, lead CRM, scheduling, analytics, and approved marketing workflows.

## Core Features

- Supabase authentication and private per-user data
- Gemini server-side content and campaign generation
- Brand profile and marketing context management
- Marketing content and campaign history
- Content calendar with draft, scheduled, and published states
- Lead CRM with status tracking and AI qualification
- Daily marketing brief and conversational marketing assistant
- Flutterwave hosted payment integration
- Public landing and pricing pages
- Protected owner administration console

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npm run lint
npm run build
```

## Required Supabase Setup

Run `supabase-schema.sql` in the Supabase SQL Editor. The script is designed to be rerunnable and includes RLS policies.

## Environment Variables

Configure values in `.env.local`:

```env
GEMINI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FLW_PUBLIC_KEY=
FLW_SECRET_KEY=
FLW_SECRET_HASH=
NEXT_PUBLIC_SITE_URL=
ADMIN_USER_IDS=
```

Never expose `SUPABASE_SERVICE_ROLE_KEY`, Flutterwave secret keys, or Gemini credentials in browser code.
