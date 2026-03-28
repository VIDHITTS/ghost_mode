# 👻 Ghost Mode

An auto-updating personal dashboard that pits you against your past self ("Ghost"). Powered by your real Newton School data.

---

## 📁 Project Structure

For maximum clarity, the project is split into two completely separate folders:

```text
ghost-mode/
├── client/          ← Frontend (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── pages/        (Dashboard, Heatmap, Forecast, Kills)
│   │   └── components/   (RaceTrack, StatsCard, Navbar)
│   └── package.json
│
├── server/          ← Backend (Node.js + Express)
│   ├── routes/           (API routes for live stats, snapshots, and DB queries)
│   ├── lib/              (Newton MCP wrapper, Supabase client, Groq client)
│   └── package.json
│
├── .env             ← API Keys (Supabase, Groq)
└── package.json     ← Root scripts to run both simultaneously
```

---

## 🚀 How to Run It Right Now

You already have the frontend and backend built, and dependencies are installed. Just follow these 3 steps:

### 1. Authenticate Newton
Make sure your computer is logged into Newton through your terminal. Run this once:
```bash
npx -y @newtonschool/newton-mcp@latest login
```
*(If it says you're already logged in, you're good!)*

### 2. Start the App
Open your terminal in the `ghost-mode` root folder and run:
```bash
npm run dev
```

This commands starts *both* folders at the same time:
* **Backend** runs on `http://localhost:3001`
* **Frontend** runs on `http://localhost:5173`

Click the `http://localhost:5173` link in your terminal to open the UI!

### 3. Add Supabase (Next Step)
Your Groq API key is already saved. The app will use "Mock Data" for now so you can see the UI. 
To unlock the real "Ghost Track" history:
1. Go to [Supabase.com](https://supabase.com) and create a free project
2. Open the SQL Editor and paste the schema (found in the Implementation Plan)
3. Copy your `Project URL` and `anon key` into the `.env` file in the root directory.

That's it! 🏁 Now beat your ghost.
