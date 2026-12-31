# Architecture

The root [package.json](../package.json) manages two npm workspaces.

```text
client/
  index.html
  vite.config.js              React, Tailwind and /api proxy
  src/main.jsx                status page and health request
  src/index.css               global styles
server/
  .env.example                configuration keys only
  src/server.js               port validation, MongoDB and listener
  src/app.js                  Express routes, Helmet and JSON errors
  src/catalogue/
    categories.js             criteria, units, directions and weights
    routes.js                 category and product endpoints with Zod checks
    repository.js             MongoDB and demo read operations
    product.js                Mongoose model and Zod specification checks
    samples.js                fictional product rows
    seedProducts.js           insert-only upserts keyed by SKU
  src/comparison/compare.js  request validation and catalogue lookup
  src/comparison/rank.js     pure weighted scoring and explanations
  src/seed.js                 seed command and connection lifecycle
  tests/                      API, model, seed and database checks
```

## Current request path

React requests GET /api/health through Vite on 127.0.0.1:5173. Vite forwards it to Express on port 5000 by default. Express calls an injected database-status function. A successful HTTP response can still report an unconfigured or disconnected database.

With a blank MONGODB_URI the API starts without MongoDB. An invalid configured connection stops startup. The seed command requires a URI. Use a dedicated development database and keep credentials in server/.env.

## Commands from the repository root

| PowerShell | Purpose |
|---|---|
| npm.cmd ci | Install the locked dependencies |
| npm.cmd run dev | Start both workspaces |
| npm.cmd run seed | Insert missing sample SKUs into the configured database |
| npm.cmd test | Run offline tests |
| npm.cmd run test:db | Run isolated MongoDB integration test |
| npm.cmd run build | Build the frontend |

## Catalogue API

Implemented GET /api/categories, GET /api/products with search and category filters, and GET /api/products/:sku. POST /api/compare returns a ranking without storing data. POST /api/comparisons and GET /api/comparisons/:shareId are planned for saved snapshots. Run npm.cmd run demo for the sample API alone. See the [API examples](../README.md).

The comparison page now uses the shared scoring module for instant priority changes. Both the browser and the Express API use the same calculations. The catalogue request supplies the browser snapshot. The API remains responsible for trusted database lookups when called.
