from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
from . import models, crud, auth, database
from .database import engine

models.Base.metadata.create_all(bind=engine)

# Seed default admin
db = database.SessionLocal()
if not db.query(models.User).filter(models.User.email == "admin@greenhouse.kz").first():
    crud.create_user(db, {
        "email": "admin@greenhouse.kz",
        "password": "adminpassword",
        "full_name": "Бас Әкімші",
        "role": "admin"
    })
db.close()

app = FastAPI(title="Greenhouse Automation System")

@app.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = crud.get_user_by_email(db, email=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/users/", response_model=None)
def create_user(user_data: dict, db: Session = Depends(database.get_db)):
    db_user = crud.get_user_by_email(db, email=user_data["email"])
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db=db, user_data=user_data)

@app.get("/admin/users/", response_model=None)
def list_users(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.check_role(["admin"]))):
    users = db.query(models.User).all()
    return [{"id": u.id, "email": u.email, "full_name": u.full_name, "role": u.role} for u in users]

@app.get("/users/me", response_model=None)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role
    }

@app.get("/materials/", response_model=None)
def read_materials(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return crud.get_materials(db)

@app.post("/materials/", response_model=None)
def create_material(material_data: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.check_role(["admin", "manager"]))):
    return crud.create_material(db=db, material_data=material_data)

@app.get("/products/", response_model=None)
def read_products(db: Session = Depends(database.get_db)):
    return crud.get_products(db)

@app.post("/orders/", response_model=None)
def create_order(order_data: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    try:
        return crud.create_customer_order(db=db, user_id=current_user.id, items=order_data["items"])
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/produce/", response_model=None)
def produce_product(production_data: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.check_role(["admin", "manager", "worker"]))):
    product_id = production_data["product_id"]
    quantity = production_data.get("quantity", 1)

    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check materials availability
    for pm in product.materials:
        material = db.query(models.Material).filter(models.Material.id == pm.material_id).first()
        if not material or material.quantity < (pm.quantity_required * quantity):
            raise HTTPException(status_code=400, detail=f"Not enough material: {material.name if material else 'Unknown'}")

    # Deduct materials and increase product stock
    for pm in product.materials:
        material = db.query(models.Material).filter(models.Material.id == pm.material_id).first()
        material.quantity -= (pm.quantity_required * quantity)

    product.stock_quantity += quantity
    db.commit()
    return {"message": f"Successfully produced {quantity} of {product.name}", "new_stock": product.stock_quantity}

@app.post("/receive-supply/", response_model=None)
def receive_supply(supply_data: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.check_role(["admin", "manager"]))):
    # Simplified supply reception
    for item in supply_data["items"]:
        material = db.query(models.Material).filter(models.Material.id == item["material_id"]).first()
        if material:
            material.quantity += item["quantity"]
            material.price_per_unit = item["price"]
    db.commit()
    return {"message": "Supply received and stock updated"}

@app.get("/ai/insights/", response_model=None)
def get_ai_insights(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.check_role(["admin", "manager"]))):
    materials = db.query(models.Material).all()
    products = db.query(models.Product).all()

    insights = []
    for mat in materials:
        if mat.quantity < 10:
            insights.append(f"Критикалық төмен қор: {mat.name} ({mat.quantity} {mat.unit}). Тезірек тапсырыс беріңіз!")

    # Simple AI logic: predict if we can produce more popular products
    for prod in products:
        can_produce = True
        for pm in prod.materials:
            if pm.material.quantity < pm.quantity_required:
                can_produce = False
                break
        if not can_produce:
            insights.append(f"Өндіріс тоқтап тұр: {prod.name} үшін материалдар жетіспейді.")

    if not insights:
        insights.append("Барлығы жақсы! Қор деңгейі қалыпты.")

    return {"insights": insights}
