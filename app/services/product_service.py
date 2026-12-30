import json
from pathlib import Path
from typing import List

from app.schemas.product import Product

DATA_FILE = Path(__file__).resolve().parents[2] / "data" / "products.json"


def load_products() -> List[Product]:
    try:
        with DATA_FILE.open("r", encoding="utf-8") as file:
            data = json.load(file)
        return [Product.model_validate(item) for item in data]
    except (json.JSONDecodeError, OSError, ValueError) as exc:
        raise RuntimeError("Product catalog is unavailable.") from exc


def get_products() -> List[Product]:
    return load_products()


def get_product(product_id: int) -> Product | None:
    return next((item for item in load_products() if item.id == product_id), None)


def get_categories() -> List[str]:
    return sorted({item.category for item in load_products()})


def search_products(query: str) -> List[Product]:
    normalized = query.strip().lower()
    if not normalized:
        return get_products()
    return [
        item for item in load_products()
        if normalized in item.name.lower() or normalized in item.description.lower()
        or normalized in item.category.lower()
    ]


def get_relevant_products(question: str, limit: int = 5) -> List[Product]:
    terms = [term.lower() for term in question.replace("?", " ").split() if len(term) >= 3]
    if not terms:
        return []
    scored: list[tuple[int, Product]] = []
    for product in get_products():
        searchable = f"{product.name} {product.category} {product.description}".lower()
        score = sum(1 for term in terms if term in searchable)
        if score:
            scored.append((score, product))
    scored.sort(key=lambda pair: (-pair[0], pair[1].id))
    return [product for _, product in scored[:limit]]
