# Srishti Dental WhatsApp Agent (simulated)

React (Vite) WhatsApp look-alike + FastAPI + LangGraph agent on Claude Haiku 5.5.
Built spec-first: read `/specs` (product, agent, api, ui, tasks).

## How it works
- `backend/data/knowledge_base.md`: clinic knowledge (from the supplied PDF), chunked by heading. Retrieved with BM25 (`kb.py`).
- `backend/data/campaigns.json`: 3 sample campaigns (invented offers; edit freely).
- `backend/agent.py`: LangGraph `route -> (declined_reply | retrieve -> respond)`, per-session memory (MemorySaver).
- `backend/main.py`: `/health`, `/campaigns`, `/campaigns/{id}/send`, `/chat`.
- `frontend/`: mock clinic site + floating WhatsApp icon + WhatsApp chat + simulation panel.

## Run locally
```bash
# backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # add ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000

# frontend (new terminal)
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm install && npm run dev  # http://localhost:5173
```

## Deploy
**Backend (Render):** New Web Service, root dir `backend`, build `pip install -r requirements.txt`,
start `uvicorn main:app --host 0.0.0.0 --port $PORT`, health check `/health` (or use `render.yaml`).
Env vars: `ANTHROPIC_API_KEY`, `FRONTEND_ORIGINS=https://<your-frontend>.vercel.app`, optional `ANTHROPIC_MODEL`.

**Frontend (Vercel/Netlify):** root dir `frontend`, build `npm run build`, output `dist`,
env `VITE_API_URL=https://<your-backend>.onrender.com`.

Notes: Render free tier sleeps when idle (first request can take ~30s; open `/health` before demoing).
Memory is in-process, so a backend restart clears agent memory (the UI keeps showing its saved chat).
Never commit your API key.

## Test checklist
1. Click the WhatsApp icon; ask about services, timings, location, prices (no price number should appear).
2. Trigger each campaign from the simulation panel; both buttons appear.
3. Tap "I'm Interested", then ask "till when is it valid?"; the answer uses that campaign.
4. Tap "Not Interested"; short polite reply.
5. Ask something off-topic or unknown (e.g. insurance); the agent does not invent facts.
6. Refresh; chat persists and still works.

## Known data caveats (from the knowledge base PDF)
No published prices, email, insurance or parking info. Campaign prices/dates here are sample data, not real clinic offers.
