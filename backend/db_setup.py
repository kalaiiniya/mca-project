"""
db_setup.py — Run this ONCE to:
  1. Create the 'resume_analyzer' PostgreSQL database (if it doesn't exist)
  2. Create all ORM tables inside it
  3. Print a success message

Usage:
  cd backend
  python db_setup.py
"""

import os
import sys
from pathlib import Path

# Load .env so DATABASE_URL is available
from dotenv import load_dotenv
load_dotenv(dotenv_path=Path(__file__).parent / ".env")

import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from sqlalchemy import text

# ── 1. Parse the DATABASE_URL ─────────────────────────────────────────────────
DATABASE_URL = os.getenv("DATABASE_URL", "")
if not DATABASE_URL or not DATABASE_URL.startswith("postgresql"):
    print("[ERROR] DATABASE_URL is not set or is not a PostgreSQL URL.")
    print("        Set it in backend/.env like:")
    print("        DATABASE_URL=postgresql://postgres:password@localhost:5432/resume_analyzer")
    sys.exit(1)

# Extract components
from urllib.parse import urlparse
parsed = urlparse(DATABASE_URL)
db_user     = parsed.username
db_password = parsed.password
db_host     = parsed.hostname
db_port     = parsed.port or 5432
db_name     = parsed.path.lstrip("/")  # e.g. "resume_analyzer"

print(f"[Setup] Target database : {db_name}")
print(f"[Setup] Host            : {db_host}:{db_port}")
print(f"[Setup] User            : {db_user}")

# ── 2. Connect to 'postgres' default DB and create our DB if needed ───────────
try:
    conn = psycopg2.connect(
        dbname="postgres",
        user=db_user,
        password=db_password,
        host=db_host,
        port=db_port,
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cur = conn.cursor()

    # Check if database already exists
    cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
    exists = cur.fetchone()

    if exists:
        print(f"[Setup] Database '{db_name}' already exists — skipping creation.")
    else:
        cur.execute(f'CREATE DATABASE "{db_name}"')
        print(f"[Setup] Database '{db_name}' created successfully.")

    cur.close()
    conn.close()

except psycopg2.OperationalError as e:
    print(f"[ERROR] Could not connect to PostgreSQL: {e}")
    print()
    print("  Please make sure PostgreSQL is installed and running, and that")
    print("  the credentials in backend/.env are correct.")
    sys.exit(1)

# ── 3. Create ORM tables via SQLAlchemy ───────────────────────────────────────
# Import after dotenv is loaded so DATABASE_URL is set correctly
from app.database import create_tables, engine

print("[Setup] Creating ORM tables ...")
create_tables()

# Verify the connection and list created tables
with engine.connect() as connection:
    result = connection.execute(
        text("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
    )
    tables = [row[0] for row in result]

print(f"[Setup] Tables in 'public' schema: {tables}")
print()
print("=" * 55)
print("  PostgreSQL connection established successfully!")
print(f"  Database : {db_name}")
print(f"  Tables   : {', '.join(tables) if tables else '(none yet)'}")
print("=" * 55)
