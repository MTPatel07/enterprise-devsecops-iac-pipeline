# SecureFlow — How to Start the Project

## Every Time You Open the Project

### Step 1 — Make sure Docker Desktop is open
Open **Docker Desktop** from the Start Menu and wait until the whale icon in the
taskbar is steady (not animated). This takes about 30 seconds.

---

### Step 2 — Start the Database + App containers
Open a terminal in the project folder and run:

```powershell
docker-compose up -d
```

This starts two containers automatically:
- `secureflow-postgres` — PostgreSQL database on port 5432
- `secureflow-app`      — Production build of the app on port 3000

To confirm both are running:
```powershell
docker ps
```
You should see both containers listed as **healthy**.

---

### Step 3 — Start the local development server (recommended)
For development with live reload, run:

```powershell
npm run dev
```

Your app is now live at:
- **http://localhost:3000** — local dev server (auto-reloads on code changes)

> Note: The `secureflow-app` Docker container also serves on port 3000.
> If both run at the same time, `npm run dev` will move to port 3001 automatically.
> For daily development, use `npm run dev`. Use Docker for production/demo.

---

### Step 4 — Open the app
Go to **http://localhost:3000** in your browser.

---

## First Time Only (one-time setup)

If the database is empty (e.g., after a fresh clone or volume wipe):

```powershell
# Apply database schema
npx drizzle-kit push

# Seed with sample products and users
npx tsx src/db/seed.ts
```

---

## Stopping the Project

```powershell
# Stop Docker containers (data is preserved)
docker-compose down

# To also wipe the database volume (clean slate):
docker-compose down -v
```

---

## Quick Reference

| Command | What it does |
|---|---|
| `docker-compose up -d` | Start database + app containers in background |
| `docker-compose down` | Stop all containers |
| `npm run dev` | Start local dev server with hot reload |
| `docker ps` | Check which containers are running |
| `npx drizzle-kit push` | Apply DB schema changes |
| `npx tsx src/db/seed.ts` | Seed database with sample data |
| `docker-compose logs -f app` | View live app container logs |

---

## Troubleshooting

### "Cannot connect to Docker" error
→ Docker Desktop is not open. Open it and wait 30 seconds, then retry.

### Port 3000 already in use
→ Another server is using port 3000. Either stop it, or just run `npm run dev`
  which will automatically pick port 3001.

### Port 5432 already in use
→ Run `docker ps` — the `secureflow-postgres` container is probably already running.
  That is fine. No action needed.

### Products not loading
→ The database may be empty. Run:
```powershell
npx drizzle-kit push
npx tsx src/db/seed.ts
```

### npm / npx commands blocked
→ Run this once to fix PowerShell permissions:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
```
