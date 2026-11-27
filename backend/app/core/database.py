from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import get_settings


def sqlalchemy_url(raw: str) -> str:
    """Accept sqlite, postgres://, postgresql://, and Neon pooled URLs."""
    url = (raw or "sqlite:///./ares.db").strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    # SQLAlchemy 2.0 uses psycopg2 for postgresql://. We ship psycopg 3.
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


def engine_options(url: str) -> dict:
    if url.startswith("sqlite"):
        return {"connect_args": {"check_same_thread": False}}
    return {
        "pool_pre_ping": True,
        "pool_recycle": 280,
        "pool_size": 5,
        "max_overflow": 0,
        "connect_args": {"prepare_threshold": None},
    }


settings = get_settings()
DATABASE_URL = sqlalchemy_url(settings.database_url)
engine = create_engine(DATABASE_URL, **engine_options(DATABASE_URL), future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
