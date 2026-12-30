from fastapi import APIRouter, HTTPException, Request

from app.config import settings
from app.limiter import limiter
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.gemini_service import generate_chat_response
from app.services.product_service import get_relevant_products

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/chat", response_model=ChatResponse)
@limiter.limit(f"{settings.ai_request_limit}/{settings.ai_request_window} seconds")
async def chat(request: Request, payload: ChatRequest):
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="AI service is not configured.")

    message = payload.message.strip()
    if not message:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    relevant = get_relevant_products(message, limit=5)
    try:
        response = await generate_chat_response(message, relevant)
        return ChatResponse(response=response)
    except TimeoutError:
        raise HTTPException(status_code=504, detail="AI request timed out.")
    except RuntimeError as exc:
        if "quota" in str(exc).lower():
            raise HTTPException(status_code=429, detail="AI quota has been exceeded.")
        raise HTTPException(status_code=502, detail="AI service is temporarily unavailable.")
