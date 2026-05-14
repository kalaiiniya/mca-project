import os
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import (
    Column, DateTime, Float, Integer, String, Text, create_engine
)
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

# Load .env from the backend root (one level up from this file's parent)
load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env")

# ── Connection URL ─────────────────────────────────────────────────────────────
# Falls back to SQLite only if DATABASE_URL is not set at all.
DB_PATH = Path(__file__).parent.parent / "resumeai.db"
DEFAULT_DATABASE_URL = f"sqlite:///{DB_PATH}"

DATABASE_URL: str = os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL)

# Fix legacy "postgres://" scheme (Heroku / old env vars)
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# ── Engine ─────────────────────────────────────────────────────────────────────
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
    )
else:
    # PostgreSQL — connection pooling for production resilience
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True,   # recycles stale connections automatically
        pool_size=5,          # keep 5 connections open
        max_overflow=10,      # allow up to 10 additional burst connections
        echo=False,           # set True to log all SQL statements (debug only)
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# ── ORM Base ───────────────────────────────────────────────────────────────────
class Base(DeclarativeBase):
    pass


# ── Models ─────────────────────────────────────────────────────────────────────
class Analysis(Base):
    """Stores every resume analysis result."""
    __tablename__ = "analyses"

    id               = Column(Integer, primary_key=True, index=True)
    filename         = Column(String(255), nullable=False)
    role             = Column(String(100),  nullable=False)
    resume_score     = Column(Float,        nullable=False)
    total_required   = Column(Integer,      nullable=False)
    # Use Text so long skill lists are never truncated on PostgreSQL
    extracted_skills = Column(Text, nullable=False)
    matched_skills   = Column(Text, nullable=False)
    missing_skills   = Column(Text, nullable=False)
    # ── ATS columns ───────────────────────────────────────────────────────────
    ats_score        = Column(Float,         nullable=True)
    ats_grade        = Column(String(2),     nullable=True)
    ats_feedback     = Column(Text,          nullable=True)   # JSON-encoded list
    ats_breakdown    = Column(Text,          nullable=True)   # JSON-encoded dict
    # ── JD-match columns (optional — only set when JD text was provided) ──────
    jd_match_score   = Column(Float,         nullable=True)
    jd_grade         = Column(String(2),     nullable=True)
    jd_skills        = Column(Text,          nullable=True)   # comma-separated
    jd_matched       = Column(Text,          nullable=True)
    jd_missing       = Column(Text,          nullable=True)
    jd_extra         = Column(Text,          nullable=True)
    created_at       = Column(DateTime, default=datetime.utcnow, nullable=False)


# ── Helpers ────────────────────────────────────────────────────────────────────
def create_tables() -> None:
    """Create all tables if they don't exist yet."""
    Base.metadata.create_all(bind=engine)


def get_db() -> Session:
    """Yield a DB session (for use as a FastAPI dependency)."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def save_analysis(db: Session, filename: str, role: str, result: dict) -> Analysis:
    """Persist an analysis result and return the saved row."""
    import json

    row = Analysis(
        filename=filename,
        role=role,
        resume_score=result["resume_score"],
        total_required=result["total_required"],
        extracted_skills=",".join(result["extracted_skills"]),
        matched_skills=",".join(result["matched_skills"]),
        missing_skills=",".join(result["missing_skills"]),
        # ATS fields
        ats_score=result.get("ats_score"),
        ats_grade=result.get("ats_grade"),
        ats_feedback=json.dumps(result["ats_feedback"]) if result.get("ats_feedback") else None,
        ats_breakdown=json.dumps(result["ats_breakdown"]) if result.get("ats_breakdown") else None,
        # JD-match fields
        jd_match_score=result.get("jd_match_score"),
        jd_grade=result.get("jd_grade"),
        jd_skills=",".join(result["jd_skills"]) if result.get("jd_skills") else None,
        jd_matched=",".join(result["jd_matched"]) if result.get("jd_matched") else None,
        jd_missing=",".join(result["jd_missing"]) if result.get("jd_missing") else None,
        jd_extra=",".join(result["jd_extra"]) if result.get("jd_extra") else None,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def _csv_to_list(val: str | None) -> list[str]:
    if not val:
        return []
    return [v for v in val.split(",") if v]


def row_to_dict(row: Analysis) -> dict:
    """Convert an ORM row to a plain dict for the API response."""
    import json

    d = {
        "id":               row.id,
        "filename":         row.filename,
        "role":             row.role,
        "resume_score":     row.resume_score,
        "total_required":   row.total_required,
        "extracted_skills": _csv_to_list(row.extracted_skills),
        "matched_skills":   _csv_to_list(row.matched_skills),
        "missing_skills":   _csv_to_list(row.missing_skills),
        "created_at":       row.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        # ATS
        "ats_score":        row.ats_score,
        "ats_grade":        row.ats_grade,
        "ats_feedback":     json.loads(row.ats_feedback) if row.ats_feedback else [],
        "ats_breakdown":    json.loads(row.ats_breakdown) if row.ats_breakdown else {},
        # JD
        "jd_match_score":   row.jd_match_score,
        "jd_grade":         row.jd_grade,
        "jd_skills":        _csv_to_list(row.jd_skills),
        "jd_matched":       _csv_to_list(row.jd_matched),
        "jd_missing":       _csv_to_list(row.jd_missing),
        "jd_extra":         _csv_to_list(row.jd_extra),
    }
    return d
