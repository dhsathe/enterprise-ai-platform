from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200

    assert response.json()["status"] == "healthy"


def test_chat_endpoint_success(monkeypatch):

    async def mock_generate_response(message: str) -> str:
        return "RAG combines retrieval and generation."

    monkeypatch.setattr(
        "app.api.routes.chat.generate_chat_response",
        mock_generate_response
    )

    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Explain RAG."
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["provider"] == "gemini"
    assert data["response"] == "RAG combines retrieval and generation."


def test_chat_endpoint_rejects_empty_message():

    response = client.post(
        "/api/v1/chat",
        json={
            "message": ""
        }
    )

    assert response.status_code == 422


def test_chat_endpoint_rejects_missing_message():

    response = client.post(
        "/api/v1/chat",
        json={}
    )

    assert response.status_code == 422