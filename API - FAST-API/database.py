from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Konfigurasi database SQLite
DATABASE_URL = "sqlite:///./sparepartku.db"

# Membuat koneksi database
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Membuat session database
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base model database
Base = declarative_base()

# Dependency untuk session database
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()