# Intelligent-Product-Comparison-Engine

**Raccoon Compare** will help shoppers compare two to four products by price and features, then rank them according to personal priorities.

## Phase 3 · Catalogue API

The current page checks the Express API and MongoDB connection. The backend now defines 12 fictional products. Browsing, scoring and sharing are planned for later phases.

## Run locally

Use Node.js 22.12+ or a newer supported major and npm. From the repository root run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the development page](http://127.0.0.1:5173). Stop both processes with Ctrl+C. On macOS or Linux use npm in place of npm.cmd.

## Try the API without Atlas

Run `npm.cmd run demo` instead of `npm.cmd run dev` to start only the read-only API with twelve sample products. This mode skips MongoDB and reports "demo" in the health response. Open these paths at http://127.0.0.1:5000 using the default port.

| GET path | Response |
|---|---|
| /api/categories | Category definitions, units and default weights |
| /api/products | Array of products sorted by SKU |
| /api/products?category=headphones&search=vela | Two sample headphones |
| /api/products/PB-01 | One product with price in paise |

Search matches literal text in names or brands, ignoring case. Supply one nonblank search term of up to 80 characters and an optional category of headphones or power-banks. No matches yield an empty array. Invalid input returns 400, a missing product returns 404 and unavailable MongoDB in normal mode returns 503. Category definitions are available offline.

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

## Load the demo catalogue

Set MONGODB_URI in server/.env to a development database dedicated to this project, including the database name raccoon_compare. Run `npm.cmd run seed` from the root. This inserts missing SKUs and preserves existing products. Six wireless headphones and six power banks illustrate different feature tradeoffs. Prices are stored in integer paise. An absent specification means unknown.

Run `npm.cmd test` for offline tests including category validation and mocked seed operations. The separate `npm.cmd run test:db` integration test downloads a MongoDB executable on first use (about 882 MB on Windows) and requires permission to run it. It uses a temporary database independent of Atlas.
