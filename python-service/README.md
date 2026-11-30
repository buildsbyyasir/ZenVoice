# ZenVoice Python Service

**Purpose:** Stripe invoice retrieval, invoice balance calculations, and PDF invoice rendering.

A dedicated FastAPI service for precise invoice balance calculations and pdf invoice rendering.

## Requirements

- Python 3.11+

## Run locally

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## API

- `GET /health`
- `GET /api/v1/capabilities`
- `POST /api/v1/tools/execute` with `{"tool":"invoice_balance","input":{...}}`
- `POST /api/v1/analytics/{action}` with `{"data":{...}}`
- OpenAPI docs: `/docs`

Run tests:

```bash
pytest -q
```

This service is called by the NestJS API for the product's business calculator. Keep it on a private network; do not expose it publicly without authentication, rate limiting, and request logging.

Invoice PDF endpoint: `POST /api/v1/documents/invoice-pdf` returns a base64-encoded PDF payload.
