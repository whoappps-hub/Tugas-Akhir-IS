from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt          
from passlib.context import CryptContext

# Import database dan model
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models

# Membuat tabel database secara otomatis
Base.metadata.create_all(bind=engine)


# SILAHKAN DI CLONE DAN DI RUN UNTUK MENCOBA API INI. JANGAN LUPA UNTUK MENGGANTI SECRET_KEY DENGAN KEY YANG LEBIH AMAN.
#SAYA AKAN CEK D
#IPERTEMUAN SELANJUTNYA DAN SAYA BERHARAP SEMUA SUDAH BISA MENGGUNAKAN FASTAPI DAN JWT UNTUK AUTENTIKASI DAN CRUD.
# FASTAPI
app = FastAPI(
    title="FastAPI CRUD + JWT",
    version="1.0.0"
)
# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://192.168.0.118:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# JWT CONFIGURATION
SECRET_KEY = "rahasia_super_aman_ganti_dengan_key_acak"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
# PASSWORD HASH
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)
# HTTP BEARER
security = HTTPBearer()
# MODEL DATA
class Item(BaseModel):
    name: str
    category: str
    stock: int
    price: float
    description: Optional[str] = None
# MODEL PERMINTAAN STOK
class StockRequest(BaseModel):
    sparepart_id: int
    quantity: int
    note: str = ""
# MODEL LOGIN
class LoginRequest(BaseModel):
    username: str
    password: str
#Jika ingin mendapatkan hashed password bcrypt dari password seperti agung123, Anda bisa menggunakan Python dengan library bcrypt.
#pip install bcrypt
ppwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

password = "uas.is"

hashed = pwd_context.hash(password)

print("Password :", password)
print("Hash     :", hashed)

print(
    "Verifikasi :",
    pwd_context.verify(password, hashed)
)
# SIMULASI DATABASE USER
users_db = {
    "admin": {
        "username": "kelompok2",
        # Password: agung123
        #hashed password dihasilkan dari bcrypt hash
        "hashed_password": 
            "$2b$12$CIbJ.ODZfx3Q/iimd6jhaOZWTrlcRjfR2ZHGe2GaW1Jkksl2BhOXq",
        "role": "admin",
    }
}
# SIMULASI DATABASE ITEM

items_db = {}
# VERIFY PASSWORD
def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    try:
        return pwd_context.verify(
            plain_password,
            hashed_password
        )
    except Exception:
        return False
    
# CREATE JWT TOKEN
def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
):
    to_encode = data.copy()
    expire = (
        datetime.now(timezone.utc)
        +
        (
            expires_delta
            or timedelta(
                minutes=ACCESS_TOKEN_EXPIRE_MINUTES
            )
        )
    )
    to_encode.update({
        "exp": expire
    })
    encoded_jwt = jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )
    return encoded_jwt
# GET CURRENT USER

# GET CURRENT USER
def get_current_user(
    credentials: HTTPAuthorizationCredentials =
        Depends(security)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token tidak valid atau telah kedaluwarsa.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        username = payload.get("sub")
        role = payload.get("role")

        if not username or not role:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    user = users_db.get(username)

    if user is None:
        raise credentials_exception

    return user
# ROOT
@app.get("/")
async def root():
    return {
        "message": "FastAPI CRUD API is running",
        "authentication": "JWT",
    }
# LOGIN
@app.post("/login")
async def login(
    request: LoginRequest
):
    user = users_db.get(
        request.username
    )
    # Username tidak ditemukan
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Username atau password salah",
        )
    # Cek password
    password_valid = verify_password(
        request.password,
        user["hashed_password"]
    )
    if not password_valid:
        raise HTTPException(
            status_code=401,
            detail="Username atau password salah",
        )
    # Generate JWT
    access_token = create_access_token({
        "sub":
            user["username"],
        "role":
            user["role"],
    })
    return {
        "access_token":
            access_token,
        "token_type":
            "bearer",
    }
# CEK USER LOGIN
@app.get("/me")
async def get_me(
    current_user: dict =
        Depends(get_current_user)

):
    return {
        "username":
            current_user["username"],
        "role":
            current_user["role"],
    }
# CREATE - POST
# WAJIB JWT SUDAH LOGIN

@app.post("/items/{item_id}")
async def create_item(
    item_id: int,
    item: Item,
    current_user: dict =
        Depends(get_current_user)
):
    if item_id in items_db:
        raise HTTPException(
            status_code=409,
            detail="Item already exists"
        )
    items_db[item_id] = item.model_dump()
    return {
        "message":
            f"Item created successfully by "
            f"{current_user['username']}",

        "item":
            items_db[item_id],
    }
# READ - GET
# TIDAK WAJIB JWT
# READ ALL ITEMS - GET
# CREATE ITEM - POST
# CREATE - POST
# Menyimpan sparepart ke SQLite
@app.post("/items")
def create_item(
    item: Item,
    db: Session = Depends(get_db)
):
    new_item = models.Sparepart(
        name=item.name,
        category=item.category,
        stock=item.stock,
        price=item.price,
        description=item.description
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return {
        "message": "Sparepart berhasil ditambahkan",
        "item_id": str(new_item.id),
        "item": {
            "name": new_item.name,
            "category": new_item.category,
            "stock": new_item.stock,
            "price": new_item.price,
            "description": new_item.description
        }
    }
# READ ALL ITEMS - GET
@app.get("/items")
def read_all_items(db: Session = Depends(get_db)):
    items = db.query(models.Sparepart).all()

    return {
        "items": [
            {
                "item_id": str(item.id),
                "name": item.name,
                "category": item.category,
                "stock": item.stock,
                "price": item.price,
                "description": item.description
            }
            for item in items
        ]
    }
# READ SINGLE ITEM - GET
@app.get("/items/{item_id}")
def read_item(
    item_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(models.Sparepart).filter(
        models.Sparepart.id == item_id
    ).first()

    if item is None:
        raise HTTPException(
            status_code=404,
            detail="Sparepart tidak ditemukan"
        )

    return {
        "item_id": str(item.id),
        "item": {
            "name": item.name,
            "category": item.category,
            "stock": item.stock,
            "price": item.price,
            "description": item.description
        }
    }
# UPDATE - PUT
# WAJIB JWT
@app.put("/items/{item_id}")
def update_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sparepart = db.query(models.Sparepart).filter(
        models.Sparepart.id == item_id
    ).first()

    if sparepart is None:
        raise HTTPException(
            status_code=404,
            detail="Sparepart tidak ditemukan"
        )

    sparepart.name = item.name
    sparepart.category = item.category
    sparepart.stock = item.stock
    sparepart.price = item.price
    sparepart.description = item.description

    db.commit()
    db.refresh(sparepart)

    return {
        "message": f"Sparepart berhasil diperbarui oleh {current_user['username']}",
        "item_id": str(sparepart.id),
        "item": {
            "name": sparepart.name,
            "category": sparepart.category,
            "stock": sparepart.stock,
            "price": sparepart.price,
            "description": sparepart.description
        }
    }
# DELETE
# WAJIB JWT
@app.delete("/items/{item_id}")
def delete_item(
    item_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sparepart = db.query(models.Sparepart).filter(
        models.Sparepart.id == item_id
    ).first()

    if sparepart is None:
        raise HTTPException(
            status_code=404,
            detail="Sparepart tidak ditemukan"
        )

    deleted_item = {
        "name": sparepart.name,
        "category": sparepart.category,
        "stock": sparepart.stock,
        "price": sparepart.price,
        "description": sparepart.description
    }

    db.delete(sparepart)
    db.commit()

    return {
        "message": f"Sparepart berhasil dihapus oleh {current_user['username']}",
        "deleted_item": deleted_item
    }
# =========================
# STOCK IN
# =========================

@app.post("/stock/in")
def stock_in(
    data: StockRequest,
    db: Session = Depends(get_db)
):
    if data.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Jumlah stok harus lebih dari 0"
        )

    sparepart = db.query(models.Sparepart).filter(
        models.Sparepart.id == data.sparepart_id
    ).first()

    if not sparepart:
        raise HTTPException(
            status_code=404,
            detail="Sparepart tidak ditemukan"
        )

    sparepart.stock += data.quantity

    transaction = models.StockTransaction(
        sparepart_id=sparepart.id,
        transaction_type="masuk",
        quantity=data.quantity,
        note=data.note
    )

    db.add(transaction)
    db.commit()
    db.refresh(sparepart)
    db.refresh(transaction)

    return {
        "message": "Stok berhasil ditambahkan",
        "sparepart": sparepart.name,
        "stock_sekarang": sparepart.stock,
        "transaction_id": transaction.id
    }


# =========================
# STOCK OUT
# =========================

@app.post("/stock/out")
def stock_out(
    data: StockRequest,
    db: Session = Depends(get_db)
):
    if data.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Jumlah stok harus lebih dari 0"
        )

    sparepart = db.query(models.Sparepart).filter(
        models.Sparepart.id == data.sparepart_id
    ).first()

    if not sparepart:
        raise HTTPException(
            status_code=404,
            detail="Sparepart tidak ditemukan"
        )

    if sparepart.stock < data.quantity:
        raise HTTPException(
            status_code=400,
            detail="Stok tidak mencukupi"
        )

    sparepart.stock -= data.quantity

    transaction = models.StockTransaction(
        sparepart_id=sparepart.id,
        transaction_type="keluar",
        quantity=data.quantity,
        note=data.note
    )

    db.add(transaction)
    db.commit()
    db.refresh(sparepart)
    db.refresh(transaction)

    return {
        "message": "Stok berhasil dikurangi",
        "sparepart": sparepart.name,
        "stock_sekarang": sparepart.stock,
        "transaction_id": transaction.id
    }
# =========================
# STOCK HISTORY
# =========================

@app.get("/stock/history")
def stock_history(db: Session = Depends(get_db)):

    transactions = db.query(models.StockTransaction).order_by(
        models.StockTransaction.id.desc()
    ).all()

    history = []

    for transaction in transactions:
        sparepart = db.query(models.Sparepart).filter(
            models.Sparepart.id == transaction.sparepart_id
        ).first()

        history.append({
            "transaction_id": transaction.id,
            "sparepart_id": transaction.sparepart_id,
            "sparepart_name": sparepart.name if sparepart else "Sparepart telah dihapus",
            "transaction_type": transaction.transaction_type,
            "quantity": transaction.quantity,
            "note": transaction.note,
            "created_at": transaction.created_at
        })

    return {
        "total_transactions": len(history),
        "history": history
    }
#pip install fastapi uvicorn python-jose[cryptography] passlib[bcrypt]