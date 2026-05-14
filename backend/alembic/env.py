"""
Alembic environment — wires our SQLAlchemy models into the migration engine.

Key points:
  - DATABASE_URL is read from .env (same as the app itself)
  - Base.metadata is imported so `alembic revision --autogenerate` can diff
    the current schema against real DB tables.
"""

from logging.config import fileConfig
from pathlib import Path

from alembic import context
from dotenv import load_dotenv
import os

# ── Load .env (backend root = parent of alembic/) ─────────────────────────────
load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env")

# ── Import our models so Alembic knows the target metadata ────────────────────
from app.database import Base, DATABASE_URL  # noqa: E402

# Alembic Config object (gives access to alembic.ini values)
config = context.config

# Inject our runtime DATABASE_URL into Alembic config
config.set_main_option("sqlalchemy.url", DATABASE_URL)

# Set up Python logging from alembic.ini
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# MetaData for autogenerate support
target_metadata = Base.metadata


# ── Offline mode (generate SQL without a live DB) ─────────────────────────────
def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


# ── Online mode (connect to live DB and apply migrations) ─────────────────────
def run_migrations_online() -> None:
    from sqlalchemy import engine_from_config, pool

    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
