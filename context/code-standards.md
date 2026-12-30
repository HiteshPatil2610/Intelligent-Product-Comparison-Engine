# Code standards

## Conventions in this repository

- Use JavaScript ES modules, two-space indentation and single quotes. Keep workspace scripts runnable in Windows PowerShell.
- Keep Express app creation separate from startup so Supertest can exercise handlers without a listener.
- Use stable SKUs and positive integer paise. Keep database values in their original units. Format them at the UI boundary.
- Derive valid specification names from [categories.js](../server/src/catalogue/categories.js). Unknown, false and zero have different meanings.
- Preserve existing catalogue edits when seeding. A unique SKU index protects against duplicate products.

## As the application grows

Validate incoming data at the API boundary. Resolve products on the server and compute scores from trusted catalogue values. Keep ranking pure and pass it plain data. Return safe JSON errors without credentials or stack traces.

Test changes with the smallest relevant suite. Include malformed inputs, missing values, ties and repeated operations. Distinguish mocked writes from database integration results. See [commands](architecture.md).
