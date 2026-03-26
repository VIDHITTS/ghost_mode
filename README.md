# 👻 Ghost Mode

Race against your past self — an auto-updating personal dashboard powered by Newton School data.

## What is Ghost Mode?

Every day, your stats get snapshotted. 30 days later, "Ghost" (past-you) appears to race against current-you. The ghost gets smarter every day.

## Tech Stack

- **Frontend**: React (Vite) + Tailwind CSS + Framer Motion
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **Data**: Newton MCP
- **AI**: Groq API (optional, for QOTD forecasting)

## Setup

```bash
# Install dependencies
npm run install:all

# Add your env vars
cp .env.example .env

# Start development
npm run dev
```

## Environment Variables

```
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key (optional)
```
