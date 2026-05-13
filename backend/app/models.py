from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Enum
from sqlalchemy.orm import relationship
from .database import Base
import datetime
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    MANAGER = "manager"
    WORKER = "worker"
    CUSTOMER = "customer"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default=UserRole.CUSTOMER)

class Material(Base):
    __tablename__ = "materials"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    unit = Column(String) # e.g., "meters", "pieces"
    quantity = Column(Float, default=0.0)
    price_per_unit = Column(Float, default=0.0)

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(String)
    price = Column(Float)
    stock_quantity = Column(Integer, default=0)
    materials = relationship("ProductMaterial", back_populates="product")

class ProductMaterial(Base):
    __tablename__ = "product_materials"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    material_id = Column(Integer, ForeignKey("materials.id"))
    quantity_required = Column(Float)

    product = relationship("Product", back_populates="materials")
    material = relationship("Material")

class SupplyOrder(Base):
    __tablename__ = "supply_orders"
    id = Column(Integer, primary_key=True, index=True)
    supplier_name = Column(String)
    status = Column(String, default="pending") # pending, received
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    items = relationship("SupplyOrderItem", back_populates="order")

class SupplyOrderItem(Base):
    __tablename__ = "supply_order_items"
    id = Column(Integer, primary_key=True, index=True)
    supply_order_id = Column(Integer, ForeignKey("supply_orders.id"))
    material_id = Column(Integer, ForeignKey("materials.id"))
    quantity = Column(Float)
    price_at_purchase = Column(Float)

    order = relationship("SupplyOrder", back_populates="items")
    material = relationship("Material")

class CustomerOrder(Base):
    __tablename__ = "customer_orders"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String, default="pending") # pending, paid, shipped, delivered
    total_price = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    items = relationship("CustomerOrderItem", back_populates="order")

class CustomerOrderItem(Base):
    __tablename__ = "customer_order_items"
    id = Column(Integer, primary_key=True, index=True)
    customer_order_id = Column(Integer, ForeignKey("customer_orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer)
    price_at_sale = Column(Float)

    order = relationship("CustomerOrder", back_populates="items")
    product = relationship("Product")
