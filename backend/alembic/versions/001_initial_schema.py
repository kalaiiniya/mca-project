"""001 initial schema — analyses table

Revision ID: 001
Revises:
Create Date: 2026-05-03
"""

from alembic import op
import sqlalchemy as sa

revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "analyses",
        sa.Column("id",               sa.Integer(),     nullable=False),
        sa.Column("filename",         sa.String(255),   nullable=False),
        sa.Column("role",             sa.String(100),   nullable=False),
        sa.Column("resume_score",     sa.Float(),       nullable=False),
        sa.Column("total_required",   sa.Integer(),     nullable=False),
        sa.Column("extracted_skills", sa.Text(),        nullable=False),
        sa.Column("matched_skills",   sa.Text(),        nullable=False),
        sa.Column("missing_skills",   sa.Text(),        nullable=False),
        sa.Column("created_at",       sa.DateTime(),    nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_analyses_id"), "analyses", ["id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_analyses_id"), table_name="analyses")
    op.drop_table("analyses")
