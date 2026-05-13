from sqlalchemy.orm import Session
from . import models, auth

# User CRUD
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user_data: dict):
    hashed_password = auth.get_password_hash(user_data["password"])
    db_user = models.User(
        email=user_data["email"],
        hashed_password=hashed_password,
        full_name=user_data["full_name"],
        role=user_data.get("role", models.UserRole.CUSTOMER)
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# Material CRUD
def get_materials(db: Session):
    return db.query(models.Material).all()

def create_material(db: Session, material_data: dict):
    db_material = models.Material(**material_data)
    db.add(db_material)
    db.commit()
    db.refresh(db_material)
    return db_material

# Product CRUD
def get_products(db: Session):
    return db.query(models.Product).all()

def create_product(db: Session, product_data: dict, materials_required: list):
    db_product = models.Product(
        name=product_data["name"],
        description=product_data.get("description"),
        price=product_data["price"],
        stock_quantity=product_data.get("stock_quantity", 0)
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)

    for mat in materials_required:
        db_pm = models.ProductMaterial(
            product_id=db_product.id,
            material_id=mat["material_id"],
            quantity_required=mat["quantity_required"]
        )
        db.add(db_pm)
    db.commit()
    return db_product

# Order CRUD
def create_customer_order(db: Session, user_id: int, items: list):
    total_price = 0
    order_items = []
    for item in items:
        product = db.query(models.Product).filter(models.Product.id == item["product_id"]).first()
        if product and product.stock_quantity >= item["quantity"]:
            price = product.price * item["quantity"]
            total_price += price
            order_items.append(models.CustomerOrderItem(
                product_id=product.id,
                quantity=item["quantity"],
                price_at_sale=product.price
            ))
            product.stock_quantity -= item["quantity"]
        else:
            raise Exception(f"Not enough stock for product {product.name if product else item['product_id']}")

    db_order = models.CustomerOrder(
        user_id=user_id,
        total_price=total_price,
        status="paid"
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    for oi in order_items:
        oi.customer_order_id = db_order.id
        db.add(oi)
    db.commit()
    return db_order
