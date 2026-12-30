from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_product_listing():
    response = client.get("/api/products")
    assert response.status_code == 200
    assert len(response.json()) >= 12


def test_product_search():
    response = client.get("/api/search", params={"q": "headphone"})
    assert response.status_code == 200
    assert any("Headphone" in item["name"] for item in response.json())


def test_product_details():
    response = client.get("/api/products/1")
    assert response.status_code == 200
    assert response.json()["id"] == 1


def test_invalid_product_id():
    response = client.get("/api/products/99999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found."


def test_categories():
    response = client.get("/api/categories")
    assert response.status_code == 200
    assert {"Electronics", "Fashion", "Home & Kitchen", "Accessories"} <= set(response.json())
