import os
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError

DATABASE_URL = (
    f"mysql+pymysql://{os.getenv('MYSQL_USER', 'appuser')}:{os.getenv('MYSQL_PASSWORD', 'apppassword')}"
    f"@{os.getenv('DB_HOST', 'db')}:{os.getenv('DB_PORT', '3306')}/{os.getenv('MYSQL_DATABASE', 'productsdb')}"
)
engine = create_engine(DATABASE_URL, pool_pre_ping=True)


def initialize_database():
    # MySQL may take a few seconds to become healthy when the stack first starts.
    for attempt in range(30):
        try:
            with engine.begin() as connection:
                connection.execute(text("""
                    CREATE TABLE IF NOT EXISTS products (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        name VARCHAR(120) NOT NULL,
                        description VARCHAR(500) DEFAULT '',
                        price DECIMAL(10, 2) NOT NULL
                    )
                """))
            return
        except OperationalError:
            if attempt == 29:
                raise
            time.sleep(2)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield
    engine.dispose()


app = FastAPI(
    title="Product Management API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=500)
    price: float = Field(gt=0)


@app.get("/api/health")
def health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}


@app.get("/api/products")
def list_products():
    with engine.connect() as connection:
        rows = connection.execute(text(
            "SELECT id, name, description, price FROM products ORDER BY id DESC"
        )).mappings().all()
    return [dict(row) for row in rows]


@app.post("/api/products", status_code=201)
def create_product(product: ProductCreate):
    with engine.begin() as connection:
        result = connection.execute(
            text("INSERT INTO products (name, description, price) VALUES (:name, :description, :price)"),
            product.model_dump(),
        )
        product_id = result.lastrowid
        row = connection.execute(
            text("SELECT id, name, description, price FROM products WHERE id = :id"),
            {"id": product_id},
        ).mappings().one()
    return dict(row)


@app.delete("/api/products/{product_id}", status_code=204)
def delete_product(product_id: int):
    with engine.begin() as connection:
        result = connection.execute(
            text("DELETE FROM products WHERE id = :id"), {"id": product_id}
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
    return None
