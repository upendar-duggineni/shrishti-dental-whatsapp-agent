import os
import re
import uuid
from datetime import datetime, timezone
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.messages import AIMessage, HumanMessage
from pydantic import BaseModel

load_dotenv()
from agent import CAMPAIGNS, graph  # noqa: E402  (after load_dotenv)

app = FastAPI(title="Srishti Dental WhatsApp Agent")
origins = [o.strip() for o in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"])

TITLES = {"interested": "I'm Interested", "not_interested": "Not Interested"}


class ChatIn(BaseModel):
    session_id: str
    message: Optional[str] = None
    button_id: Optional[str] = None


class SendIn(BaseModel):
    session_id: str


def now():
    return datetime.now(timezone.utc).isoformat()


def buttons_for(cid: int):
    return [{"id": f"c{cid}:{a}", "title": t} for a, t in TITLES.items()]


def reply(text, buttons=None):
    return {"id": str(uuid.uuid4()), "type": "interactive" if buttons else "text", "text": text, "buttons": buttons or [], "timestamp": now()}


def cfg(sid):
    return {"configurable": {"thread_id": sid}}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/campaigns")
def campaigns():
    return [{"id": c["id"], "title": c["title"], "buttons": buttons_for(c["id"])} for c in CAMPAIGNS.values()]


@app.post("/campaigns/{cid}/send")
def send_campaign(cid: int, body: SendIn):
    camp = CAMPAIGNS.get(cid)
    if not camp:
        raise HTTPException(404, "Unknown campaign")
    graph.update_state(
        cfg(body.session_id),
        {"messages": [AIMessage(content=camp["message"])], "campaign_id": cid, "campaign_status": "sent"},
        as_node="respond",
    )
    return {"session_id": body.session_id, "campaign_id": cid, "campaign_status": "sent",
            "replies": [reply(camp["message"], buttons_for(cid))]}


@app.post("/chat")
def chat(body: ChatIn):
    if bool(body.message) == bool(body.button_id):
        raise HTTPException(422, "Send exactly one of message or button_id")
    if body.button_id:
        m = re.fullmatch(r"c(\d+):(interested|not_interested)", body.button_id)
        if not m or int(m.group(1)) not in CAMPAIGNS:
            raise HTTPException(400, "Invalid button_id")
        event = {"type": "button", "campaign_id": int(m.group(1)), "action": m.group(2)}
        text = TITLES[m.group(2)]
    else:
        event = {"type": "text"}
        text = body.message.strip()[:1000]
    out = graph.invoke({"messages": [HumanMessage(content=text)], "event": event}, cfg(body.session_id))
    return {
        "session_id": body.session_id,
        "campaign_id": out.get("campaign_id"),
        "campaign_status": out.get("campaign_status"),
        "mode": out.get("mode"),
        "replies": [reply(out["messages"][-1].content)],
    }
