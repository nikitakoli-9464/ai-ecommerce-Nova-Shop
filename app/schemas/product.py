from pydantic import BaseModel, Field


class Product(BaseModel):
    id: int = Field(gt=0)
    name: str
    category: str
    price: float = Field(gt=0)
    description: str
    image: str
    stock: int = Field(ge=0)
    rating: float = Field(ge=0, le=5)
