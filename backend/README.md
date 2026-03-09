# SignBridge AI — Backend

FastAPI backend that fetches YouTube transcripts and extracts meaningful words for sign-language animation mapping.

## Project Structure

```
sign-lang/
├── backend/
│   ├── main.py            # FastAPI application (all endpoints + NLP logic)
│   └── requirements.txt   # Python dependencies
└── src/                   # React + Vite frontend (existing)
```

## Quick Start

### 1 — Create & activate a virtual environment

**Windows (PowerShell)**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
cd backend
python -m venv venv
source venv/bin/activate
```

### 2 — Install dependencies

```bash
pip install -r requirements.txt
```

### 3 — Run the server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API is now live at **http://localhost:8000**

Interactive Swagger docs → **http://localhost:8000/docs**

---

## API Reference

### `GET /`
Health check.

```json
{ "status": "ok", "message": "SignBridge AI backend is running." }
```

---

### `POST /extract-sign-words`

Extract sign-language-ready words from a YouTube video transcript.

**Request body**
```json
{ "video_id": "dQw4w9WgXcQ" }
```

**Success response (200)**
```json
{ "words": ["hello", "welcome", "learn", "technology", "future"] }
```

**Error responses**

| Status | Reason |
|--------|--------|
| 404 | Captions disabled / no transcript / video unavailable |
| 422 | Invalid `video_id` format OR transcript yields no words |
| 500 | Unexpected API / network failure |

---

## Test with curl

```bash
curl -X POST http://localhost:8000/extract-sign-words \
     -H "Content-Type: application/json" \
     -d '{"video_id": "dQw4w9WgXcQ"}'
```

Or with PowerShell:
```powershell
Invoke-RestMethod -Method POST `
  -Uri http://localhost:8000/extract-sign-words `
  -ContentType "application/json" `
  -Body '{"video_id": "dQw4w9WgXcQ"}'
```

---

## Connecting to the Frontend

In your React code, replace mock data with:

```js
const res = await fetch("http://localhost:8000/extract-sign-words", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ video_id: videoId }),
});
const { words } = await res.json();
```

CORS is pre-configured to allow `http://localhost:5173` (Vite default).
