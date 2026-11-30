import json
import logging
import os
import re
import uuid
from datetime import datetime, timezone
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from langchain_core.messages import AIMessage, HumanMessage
from pydantic import BaseModel, Field

# Load environment variables before importing the agent, because the agent
# reads its model/API configuration during initialization.
load_dotenv()

from agent import CAMPAIGNS, graph  # noqa: E402

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Srishti Dental WhatsApp Agent",
    version="1.0.0",
    description="Backend API for the Srishti Dental Clinic chat assistant.",
)

# Set FRONTEND_ORIGINS to a comma-separated list in production.
# Example: https://your-frontend.vercel.app
origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173"
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

TITLES = {
    "interested": "I'm Interested",
    "not_interested": "Not Interested",
}

# Monetary information must never be sent in chatbot or campaign responses.
# This deliberately includes "free" and EMI/payment terms, as requested.
MONEY_PATTERN = re.compile(
    r"₹|\$|€|£|\b(?:INR|Rs\.?|price|pricing|cost|fee|fees|charge|charges|"
    r"discount|EMI|installment|instalment|payment|payments|affordability|free)\b|"
    r"\b\d+(?:\.\d+)?\s*%",
    re.IGNORECASE,
)

SAFE_CONTACT_REPLY = (
    "Please contact or WhatsApp our clinic team on 73861 02171. "
    "They will be happy to help with your enquiry."
)


class ChatIn(BaseModel):
    session_id: str = Field(..., min_length=1, max_length=128)
    message: Optional[str] = Field(default=None, max_length=1000)
    button_id: Optional[str] = Field(default=None, max_length=64)


class SendIn(BaseModel):
    session_id: str = Field(..., min_length=1, max_length=128)


def clean_session_id(session_id: str) -> str:
    """Validate and normalize the conversation identifier."""
    cleaned = session_id.strip()
    if not cleaned:
        raise HTTPException(status_code=422, detail="session_id cannot be empty")
    return cleaned


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def buttons_for(campaign_id: int) -> list[dict]:
    return [
        {"id": f"c{campaign_id}:{action}", "title": title}
        for action, title in TITLES.items()
    ]


def reply(text: str, buttons: Optional[list[dict]] = None) -> dict:
    return {
        "id": str(uuid.uuid4()),
        "type": "interactive" if buttons else "text",
        "text": text,
        "buttons": buttons or [],
        "timestamp": now(),
    }


def cfg(session_id: str) -> dict:
    return {"configurable": {"thread_id": session_id}}


def message_text(content) -> str:
    """Convert LangChain message content to plain text safely."""
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        return "".join(
            block.get("text", "")
            for block in content
            if isinstance(block, dict) and block.get("type") == "text"
        ).strip()
    return str(content).strip()


def campaign_has_money(campaign: dict) -> bool:
    """Check all campaign content that could be sent or used as model context."""
    campaign_text = " ".join(
        [
            str(campaign.get("title", "")),
            str(campaign.get("message", "")),
            json.dumps(campaign.get("details", {}), ensure_ascii=False),
        ]
    )
    return bool(MONEY_PATTERN.search(campaign_text))


@app.get("/", tags=["system"])
def root():
    return {
        "service": "Srishti Dental WhatsApp Agent",
        "status": "running",
        "health": "/health",
        "docs": "/docs",
    }


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    # Browsers request this automatically. 204 means no icon is provided.
    return Response(status_code=204)


@app.get("/campaigns", tags=["campaigns"])
def campaigns():
    return [
        {
            "id": campaign["id"],
            "title": campaign["title"],
            "buttons": buttons_for(campaign["id"]),
        }
        for campaign in CAMPAIGNS.values()
    ]


@app.post("/campaigns/{cid}/send", tags=["campaigns"])
def send_campaign(cid: int, body: SendIn):
    session_id = clean_session_id(body.session_id)
    campaign = CAMPAIGNS.get(cid)

    if campaign is None:
        raise HTTPException(status_code=404, detail="Unknown campaign")

    # Campaign content is sent directly to the visitor, so reject unsafe
    # content here rather than relying only on the AI system prompt.
    if campaign_has_money(campaign):
        logger.error("Campaign %s contains monetary information; send blocked.", cid)
        raise HTTPException(
            status_code=409,
            detail="Campaign content requires review before it can be sent.",
        )

    try:
        graph.update_state(
            cfg(session_id),
            {
                "messages": [AIMessage(content=campaign["message"])],
                "campaign_id": cid,
                "campaign_status": "sent",
            },
            as_node="respond",
        )
    except Exception:
        logger.exception("Unable to update conversation state for campaign %s", cid)
        raise HTTPException(
            status_code=500,
            detail="Unable to start this campaign conversation.",
        )

    return {
        "session_id": session_id,
        "campaign_id": cid,
        "campaign_status": "sent",
        "replies": [reply(campaign["message"], buttons_for(cid))],
    }


@app.post("/chat", tags=["chat"])
def chat(body: ChatIn):
    session_id = clean_session_id(body.session_id)

    # Require exactly one non-empty message or button ID.
    has_message = body.message is not None
    has_button = body.button_id is not None
    if has_message == has_button:
        raise HTTPException(
            status_code=422,
            detail="Send exactly one of message or button_id.",
        )

    if has_button:
        match = re.fullmatch(
            r"c(\d+):(interested|not_interested)",
            body.button_id or "",
        )
        if not match:
            raise HTTPException(status_code=400, detail="Invalid button_id")

        campaign_id = int(match.group(1))
        if campaign_id not in CAMPAIGNS:
            raise HTTPException(status_code=400, detail="Invalid button_id")

        event = {
            "type": "button",
            "campaign_id": campaign_id,
            "action": match.group(2),
        }
        user_text = TITLES[match.group(2)]
    else:
        user_text = (body.message or "").strip()
        if not user_text:
            raise HTTPException(
                status_code=422,
                detail="message cannot be empty or whitespace.",
            )
        user_text = user_text[:1000]
        event = {"type": "text"}

    try:
        result = graph.invoke(
            {
                "messages": [HumanMessage(content=user_text)],
                "event": event,
            },
            cfg(session_id),
        )
        messages = result.get("messages") or []
        if not messages:
            raise RuntimeError("The assistant returned no messages.")

        assistant_text = message_text(messages[-1].content)
        if not assistant_text:
            assistant_text = SAFE_CONTACT_REPLY

        # Final server-side safeguard: do not return monetary information
        # even if the model ignores its system instructions.
        if MONEY_PATTERN.search(assistant_text):
            assistant_text = SAFE_CONTACT_REPLY

    except HTTPException:
        raise
    except Exception:
        logger.exception("Chat processing failed for session %s", session_id)
        raise HTTPException(
            status_code=500,
            detail="The assistant is temporarily unavailable. Please try again.",
        )

    return {
        "session_id": session_id,
        "campaign_id": result.get("campaign_id"),
        "campaign_status": result.get("campaign_status"),
        "mode": result.get("mode"),
        "replies": [reply(assistant_text)],
    }
