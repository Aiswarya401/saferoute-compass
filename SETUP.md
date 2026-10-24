# SafeRoute — local setup

```text
/                 React frontend (TanStack Start + Vite + Tailwind)
  src/routes/     pages: welcome, login, register, navigate, places, call, sos, profile
  src/components/ AppShell (persistent nav), SimMap, AuthForm
  src/lib/        sim-data.ts (simulated routes/places/scoring), api.ts (data layer)
backend/          Node.js + Express API
  src/server.js   REST endpoints
  sql/schema.sql  MySQL schema
  sql/sample_data.sql
```

All map, route, location and safety data is **simulated**. SOS only records an event; nothing is sent.

## 1. Requirements
Node.js 20+, MySQL 8+, Git.

## 2. MySQL
```bash
mysql -u root -p < backend/sql/schema.sql
mysql -u root -p < backend/sql/sample_data.sql
```
Create an app user (choose your own password):
```sql
CREATE USER 'saferoute_app'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE ON saferoute.* TO 'saferoute_app'@'localhost';
```

## 3. Backend
```bash
cd backend
cp .env.example .env      # fill DB_PASSWORD and JWT_SECRET
npm install
npm run dev               # http://localhost:4000/api/health
```

## 4. Frontend
In the project root create `.env.local`:
```
VITE_API_URL=http://localhost:4000
```
Then:
```bash
npm install
npm run dev               # http://localhost:8080
```
Without `VITE_API_URL` the frontend runs in **demo mode** and keeps data in browser storage.

## 5. GitHub
In Lovable: Project settings → Git → Connect GitHub (creates a private repo with two-way sync). Or locally:
```bash
git init && git add . && git commit -m "SafeRoute prototype"
git remote add origin https://github.com/<you>/saferoute.git
git push -u origin main
```
`.env` files are git-ignored — never commit credentials.

## API
| Method | Path | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | – |
| GET/PUT | /api/users/me | JWT |
| GET/POST/DELETE | /api/contacts[/:id] | JWT |
| GET/POST | /api/trips | JWT |
| GET/POST | /api/sos | JWT |
| GET | /api/places?type= | – |
