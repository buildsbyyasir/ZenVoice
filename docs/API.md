## API overview

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/dashboard/summary`
- `GET /api/tools/catalog`, `POST /api/tools/execute` — product-specific calculator/analysis tool
- `GET/POST /api/records`
- `GET/PATCH/DELETE /api/records/:id`
- `POST /api/records/:id/actions`
- `GET/POST /api/records/:id/related`
- `PATCH/DELETE /api/records/related/:childId`

Authenticated endpoints require `Authorization: Bearer <accessToken>`. The server derives `orgId` from the verified JWT; it never accepts a browser-supplied workspace ID for data scoping.

