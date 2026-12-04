# Mongol Kitchen

Manage the ingredients you have at home and find traditional Mongolian recipes you can cook with them.

Next.js + React + TypeScript (frontend), Express + MongoDB/Mongoose + JWT (backend). UI in Mongolian and English.

## Run

```bash
# Backend
cd server
cp .env.example .env      # set MONGODB_URI and JWT_SECRET
npm install
npm run seed              # imports ingredients + recipes (safe to run again)
npm run dev               # http://localhost:8080

# Frontend (new terminal, project root)
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8080
npm install
npm run dev                  # http://localhost:3000
```

## Structure

- `app/` – pages (one folder per page), `_components/` (UI parts), `_lib/` (API calls, types, matching algorithm, translations)
- `server/` – `route/` → `controller/` → `models/`, `data/` (JSON source data), `seed.js`
- Matching algorithm: `app/_lib/recipeMatcher.ts`
