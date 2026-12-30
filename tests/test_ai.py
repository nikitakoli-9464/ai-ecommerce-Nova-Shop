from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app

client = TestClient(app)


def test_empty_ai_message():
    original = settings.gemini_api_key
    settings.gemini_api_key = "test-key"
    try:
        response = client.post("/api/ai/chat", json={"message": "   "})
        assert response.status_code == 422
    finally:
        settings.gemini_api_key = original


def test_excessively_long_ai_message():
    original = settings.gemini_api_key
    settings.gemini_api_key = "test-key"
    try:
        response = client.post("/api/ai/chat", json={"message": "x" * 501})
        assert response.status_code == 422
    finally:
        settings.gemini_api_key = original


def test_missing_api_key():
    original = settings.gemini_api_key
    settings.gemini_api_key = ""
    try:
        response = client.post("/api/ai/chat", json={"message": "Show me headphones"})
        assert response.status_code == 503
    finally:
        settings.gemini_api_key = original


@patch("app.routes.ai.generate_chat_response", new_callable=AsyncMock)
def test_ai_success(mock_generate):
    mock_generate.return_value = "The Nova Wireless Headphones are available for $89.99."
    original = settings.gemini_api_key
    settings.gemini_api_key = "test-key"
    try:
        response = client.post("/api/ai/chat", json={"message": "Show me headphones"})
        assert response.status_code == 200
        assert "Nova Wireless Headphones" in response.json()["response"]
    finally:
        settings.gemini_api_key = original


@patch("app.routes.ai.generate_chat_response", new_callable=AsyncMock)
def test_gemini_failure(mock_generate):
    mock_generate.side_effect = RuntimeError("Gemini API request failed.")
    original = settings.gemini_api_key
    settings.gemini_api_key = "test-key"
    try:
        response = client.post("/api/ai/chat", json={"message": "Show me headphones"})
        assert response.status_code == 502
    finally:
        settings.gemini_api_key = original


def test_rate_limiting():
    original = settings.gemini_api_key
    settings.gemini_api_key = ""
    try:
        response = None
        for _ in range(settings.ai_request_limit + 1):
            response = client.post("/api/ai/chat", json={"message": "Show me headphones"})
        assert response.status_code in (429, 503)
    finally:
        settings.gemini_api_key = original
