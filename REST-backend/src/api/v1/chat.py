import os
import logging

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from google.cloud import firestore

from src.utils.firestore import get_firestore_client
from src.utils.genai import get_genai_client

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Chat"])

COLLECTION_NAME = os.getenv("FIRESTORE_COLLECTION", "experts_requests")


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    reply: str


async def _build_er_context(db: firestore.AsyncClient) -> str:
    """Fetch all ERs and format as compact text for the system prompt."""
    query = db.collection(COLLECTION_NAME)
    lines: list[str] = []
    async for doc in query.stream():
        d = doc.to_dict()
        status = d.get("fsa_status", d.get("status", "Unknown"))
        account = d.get("account_name", "Unknown")
        owner = d.get("assigned_ce_name", "Unknown")
        opp_amount = d.get("opportunity_amount", 0)
        sentiment = d.get("fsa_sentiment", "neutral")
        blockers = d.get("fsa_blockers", [])
        hygiene = d.get("fsa_hygiene_status", "incomplete")
        products = d.get("fsa_er_products", [])
        start = d.get("fsa_start_date", d.get("request_start_date", ""))
        end = d.get("fsa_end_date", "")
        details = d.get("details", "")

        blocker_str = "; ".join(blockers) if blockers else "none"
        product_str = ", ".join(products) if products else "n/a"
        lines.append(
            f"- {doc.id} | {account} | status={status} | owner={owner} "
            f"| opp=${opp_amount:,.0f} | sentiment={sentiment} "
            f"| blockers={blocker_str} | hygiene={hygiene} "
            f"| products={product_str} | start={start} | end={end} "
            f"| details={details[:200]}"
        )
    return "\n".join(lines) if lines else "No ER data available."


SYSTEM_PROMPT = """You are an Expert Request (ER) data assistant for a sales engineering team.
You have access to the current ER portfolio data below. Answer questions about ERs accurately and concisely.
When referencing ERs, use their ID and account name. Format monetary values with $ and K/M suffixes.
Use markdown formatting for lists and emphasis.

Current ER Data:
{er_context}
"""


@router.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    db: firestore.AsyncClient = Depends(get_firestore_client),
):
    """AI chat endpoint — answers questions about ER data using Gemini."""
    try:
        client = get_genai_client()
    except Exception as e:
        logger.error(f"Failed to initialise GenAI client: {e}")
        return ChatResponse(
            reply="I'm unable to connect to the AI service right now. Please try again later."
        )

    er_context = await _build_er_context(db)
    system_prompt = SYSTEM_PROMPT.format(er_context=er_context)

    # Build conversation contents for Gemini
    contents = []
    for msg in body.history:
        contents.append({"role": msg.role, "parts": [{"text": msg.content}]})
    contents.append({"role": "user", "parts": [{"text": body.message}]})

    try:
        model = os.getenv("FLASH_MODEL", "gemini-2.0-flash-exp")
        response = client.models.generate_content(
            model=model,
            contents=contents,
            config={
                "system_instruction": system_prompt,
                "temperature": 0.3,
                "max_output_tokens": 1024,
            },
        )
        return ChatResponse(reply=response.text.strip())
    except Exception as e:
        logger.error(f"GenAI chat error: {e}")
        return ChatResponse(
            reply="Sorry, I encountered an error processing your question. Please try again."
        )
