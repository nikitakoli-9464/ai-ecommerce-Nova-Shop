# Nova Shop: AI-Powered E-Commerce

A complete beginner-friendly e-commerce demo built with HTML, CSS, vanilla JavaScript, FastAPI, Pydantic, and Google's GenAI SDK.

## Features

- Responsive product catalog
- Search and category filtering
- Product details, stock, and ratings
- Persistent shopping cart
- Floating Gemini shopping assistant
- Catalog-grounded AI responses
- Validation, CORS, timeout, and IP rate limiting

## Technology Stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Python, FastAPI, Pydantic
- AI: Google GenAI SDK
- Data: JSON

## Project Structure

```text
ai-ecommerce/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── limiter.py
│   ├── routes/
│   ├── services/
│   └── schemas/
├── data/products.json
├── frontend/
├── tests/
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation

Windows PowerShell:

```powershell
cd ai-ecommerce
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cd ai-ecommerce
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`. The default model is `gemini-helium`, the currently documented fast Gemini model identifier as of verification. Override `GEMINI_MODEL` if your project has access to a different supported model.

## Run

Backend:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend from a separate terminal:

```powershell
cd frontend
python -m http.server 5500
```

Open `http://127.0.0.1:5500`.

Interactive API documentation is at `http://127.0.0.1:8000/docs`.

## Environment Variables

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model identifier |
| `FRONTEND_ORIGIN` | Allowed frontend CORS origin |
| `AI_MAX_OUTPUT_TOKENS` | Maximum generated response tokens |
| `AI_REQUEST_LIMIT` | AI requests allowed per window |
| `AI_REQUEST_WINDOW` | AI rate-limit window in seconds |

## API

- `GET /api/health` — service health
- `GET /api/products` — all products
- `GET /api/products/{product_id}` — product details
- `GET /api/categories` — categories
- `GET /api/search?q=...` — search name, description, or category
- `POST /api/ai/chat` — catalog-grounded AI chat

Chat body:

```json
{"message":"Which headphones are available?"}
```

## AI Safety

Only up to five relevant catalog records are sent to Gemini. Descriptions are truncated, user input is limited to 500 characters, output is capped, and the system instruction forbids unsupported product claims or unrelated answers. Responses are checked for empty output and transactional claims. Backend data remains the source of truth for product IDs, prices, stock, and cart operations.

## Testing

```powershell
pytest -v
```

Tests cover health, products, search, categories, invalid IDs, chat validation, missing credentials, mocked Gemini success/failure, and API limits. No tests require a real API key or consume Gemini quota.

## Security and Limitations

- Never commit `.env`.
- CORS allows only `FRONTEND_ORIGIN`.
- The API key remains in backend environment variables.
- The cart is browser-local and is not transactional.
- SlowAPI uses process memory and is suitable only for local/demo use. Production should use a shared rate limiter and authentication.
- Gemini model availability and quotas depend on your Google account.
