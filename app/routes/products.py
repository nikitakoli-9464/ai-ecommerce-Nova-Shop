from fastapi import APIRouter, HTTPException, Query

from app.schemas.product import Product
from app.services.product_service import get_categories, get_product, get_products, search_products

router = APIRouter(prefix="/api", tags=["products"])


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/products", response_model=list[Product])
def products():
    return get_products()


@router.get("/products/{product_id}", response_model=Product)
def product_detail(product_id: int):
    product = get_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product


@router.get("/categories", response_model=list[str])
def categories():
    return get_categories()


@router.get("/search", response_model=list[Product])
def search(q: str = Query(default="", max_length=100)):
    return search_products(q)
