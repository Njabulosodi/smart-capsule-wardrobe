import os
import tempfile
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


DATA_DIR = Path(os.getenv("LOCALAPPDATA") or tempfile.gettempdir()) / "IntelliNest"
try:
    DATA_DIR.mkdir(exist_ok=True)
except OSError:
    DATA_DIR = Path(tempfile.gettempdir()) / "IntelliNest"
    DATA_DIR.mkdir(exist_ok=True)

DATABASE_URL = os.getenv("INTELLINEST_DATABASE_URL", f"sqlite:///{DATA_DIR / 'intellinest.db'}")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
