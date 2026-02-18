# Support Ticket System

A full-stack support ticket system with AI-powered ticket classification.

**Stack:** Django + DRF (backend), React + Vite (frontend), PostgreSQL (database), Google Gemini (LLM), Docker Compose (infrastructure)

---

## Quick Start

```bash
# Set your Gemini API key
export GEMINI_API_KEY=your_key_here

# Build and run everything
docker-compose up --build
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api/
- **Admin panel:** http://localhost:8000/admin/

The app is fully functional after `docker-compose up`. The LLM classification feature requires a valid Gemini API key.

---

## LLM Choice: Google Gemini

I chose **Google Gemini** (`gemini-2.0-flash`) for the following reasons:

1. **Speed** — `gemini-2.0-flash` has very low latency, ideal for real-time classification as the user types
2. **Cost** — generous free tier, no credit card needed for testing
3. **JSON output** — Gemini reliably follows structured JSON output instructions
4. **Simple SDK** — the `google-genai` Python SDK is lightweight with minimal boilerplate

### Prompt Design

The classification prompt (in `backend/tickets/llm.py`) provides:
- Explicit guidelines mapping keywords to categories (billing, technical, account, general)
- Priority rubrics (critical = outage/data loss, high = major feature broken, etc.)
- Strict JSON output format to minimize parsing issues
- Fallback: if the LLM returns invalid data, defaults to `general` category and `medium` priority

### Error Handling

- If no API key is configured, classification is skipped silently
- If the LLM is unreachable or returns invalid JSON, the endpoint returns safe defaults
- The frontend handles LLM failures gracefully — the user can always manually select category and priority

---

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   React +    │────▶│   Django +   │────▶│  PostgreSQL  │
│   Nginx      │     │   DRF        │     │              │
│   :3000      │     │   :8000      │     │   :5432      │
└──────────────┘     └──────────────┘     └──────────────┘
                           │
                           ▼
                     ┌──────────────┐
                     │ Google       │
                     │ Gemini API   │
                     └──────────────┘
```

Nginx serves the React build and proxies `/api/` requests to Django. This avoids CORS issues in production.

---

## Design Decisions

1. **DB-level aggregation** — The `/api/tickets/stats/` endpoint uses Django ORM's `annotate()` and `Count()` for all aggregations. No Python-level loops.

2. **Debounced classification** — The frontend debounces the LLM classify call (800ms after the user stops typing, minimum 20 chars). This avoids spamming the API.

3. **ViewSet with custom actions** — Used DRF's `@action` decorator for `stats` and `classify` endpoints, keeping all ticket-related logic in a single ViewSet.

4. **Model ordering** — `Ticket.Meta.ordering = ["-created_at"]` ensures newest-first ordering at the database level.

5. **No authentication** — Per assignment requirements, the system is open access. Adding auth would be a simple addition via DRF's authentication classes.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tickets/` | Create a new ticket (201) |
| GET | `/api/tickets/` | List all tickets (supports `?category=`, `?priority=`, `?status=`, `?search=`) |
| PATCH | `/api/tickets/<id>/` | Update a ticket |
| GET | `/api/tickets/stats/` | Aggregated statistics |
| POST | `/api/tickets/classify/` | LLM classification |

---

## Project Structure

```
├── backend/
│   ├── config/          # Django project settings
│   ├── tickets/         # Main app (models, views, serializers, LLM)
│   ├── Dockerfile
│   ├── entrypoint.sh    # Waits for DB, runs migrations, starts gunicorn
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/         # API service layer
│   │   └── components/  # React components
│   ├── nginx.conf       # Serves build + proxies API
│   └── Dockerfile       # Multi-stage (node build → nginx serve)
├── docker-compose.yml
└── README.md
```

---

## Local Development (without Docker)

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
export GEMINI_API_KEY=your_key
python manage.py migrate
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
VITE_API_URL=http://localhost:8000/api npm run dev
```
