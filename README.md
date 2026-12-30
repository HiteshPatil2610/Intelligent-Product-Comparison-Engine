# Intelligent-Product-Comparison-Engine

**Raccoon Compare** will help shoppers compare two to four products by price and features, then rank them according to personal priorities.

## Phase 1 · Application foundation

The current page checks the Express API and MongoDB connection. Product data, scoring and sharing are planned for later phases.

## Run locally

Use Node.js 22.12+ or a newer supported major and npm. From the repository root run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the development page](http://127.0.0.1:5173). Stop both processes with Ctrl+C. On macOS or Linux use npm in place of npm.cmd.

## Connect MongoDB

The API can start without credentials for the initial smoke test. To enable MongoDB, copy `server/.env.example` to `server/.env` if the latter does not already exist. Set MONGODB_URI there to your MongoDB connection string including the database name. Restart both processes. Keep credentials out of Git.

## How the request works

1. React in `client/src/main.jsx` requests `/api/health` when the page opens or you click **Check again**.
2. Vite proxies /api requests to Express on port 5000 by default. Database credentials stay on the server.
3. `server/src/server.js` validates the port, connects Mongoose if configured and starts the listener. A failed initial connection stops startup.
4. `server/src/app.js` reports API health separately from database status. The injected database status function lets tests exercise the routes without a running database.

## Checks

- `npm.cmd test` runs Vitest and Supertest for health, JSON 404 responses and malformed JSON.
- `npm.cmd run build` creates the production frontend in client/dist. A deployed frontend will need /api routed to the backend.
