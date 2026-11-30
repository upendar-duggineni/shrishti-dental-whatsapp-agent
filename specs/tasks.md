# Implementation Plan

## Phase 0: Specs
- [x] product-spec.md
- [x] agent-spec.md
- [x] api-spec.md
- [x] ui-spec.md

## Phase 1: Data
- [x] `backend/data/knowledge_base.md` from the clinic PDF (chunked by heading)
- [x] `backend/data/campaigns.json` (3 campaigns)

## Phase 2: Backend
- [x] `kb.py` BM25 retrieval
- [x] `agent.py` LangGraph (route, declined_reply, retrieve, respond) + MemorySaver
- [x] `main.py` /health, /campaigns, /campaigns/{id}/send, /chat, CORS, env config
- [ ] Manual tests for AC2-AC8 (run with your API key)

## Phase 3: Frontend
- [x] Vite scaffold, `api.js`
- [x] WhatsApp chat components and styles
- [x] Interactive reply buttons
- [x] Simulation panel + mock website + floating icon
- [x] localStorage persistence

## Phase 4: Deploy
- [ ] Backend on Render (`ANTHROPIC_API_KEY`, `FRONTEND_ORIGINS`)
- [ ] Frontend on Vercel (`VITE_API_URL`)
- [ ] Run the test checklist on live URLs
