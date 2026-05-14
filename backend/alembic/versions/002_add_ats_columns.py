"""002 add ATS columns

Revision ID: 002
Revises: 001
Create Date: 2026-05-03
"""

from alembic import op
import sqlalchemy as sa

revision = "002"
down_revision = "001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("analyses", sa.Column("ats_score",     sa.Float(),    nullable=True))
    op.add_column("analyses", sa.Column("ats_grade",     sa.String(2),  nullable=True))
    op.add_column("analyses", sa.Column("ats_feedback",  sa.Text(),     nullable=True))
    op.add_column("analyses", sa.Column("ats_breakdown", sa.Text(),     nullable=True))


def downgrade() -> None:
    op.drop_column("analyses", "ats_breakdown")
    op.drop_column("analyses", "ats_feedback")
    op.drop_column("analyses", "ats_grade")
    op.drop_column("analyses", "ats_score")
