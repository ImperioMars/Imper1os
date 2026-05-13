import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base, get_db
from app.main import app
from app import models
from fastapi.testclient import TestClient

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture
def db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

def test_material_stock_logic(db):
    # Setup
    material = models.Material(name="Steel Tube", unit="m", quantity=100.0)
    db.add(material)
    db.commit()

    product = models.Product(name="Small Greenhouse", price=1000.0, stock_quantity=0)
    db.add(product)
    db.commit()

    pm = models.ProductMaterial(product_id=product.id, material_id=material.id, quantity_required=10.0)
    db.add(pm)
    db.commit()

    # Logic: produce 2 units
    quantity_to_produce = 2
    product.stock_quantity += quantity_to_produce
    material.quantity -= (pm.quantity_required * quantity_to_produce)
    db.commit()

    assert product.stock_quantity == 2
    assert material.quantity == 80.0
