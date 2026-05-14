"""003 add JD match columns

Revision ID: 003
Revises: 002
Create Date: 2026-05-03
"""

from alembic import op
import sqlalchemy as sa

revision = "003"
down_revision = "002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("analyses", sa.Column("jd_match_score", sa.Float(),   nullable=True))
    op.add_column("analyses", sa.Column("jd_grade",       sa.String(2), nullable=True))
    op.add_column("analyses", sa.Column("jd_skills",      sa.Text(),    nullable=True))
    op.add_column("analyses", sa.Column("jd_matched",     sa.Text(),    nullable=True))
    op.add_column("analyses", sa.Column("jd_missing",     sa.Text(),    nullable=True))
    op.add_column("analyses", sa.Column("jd_extra",       sa.Text(),    nullable=True))


def downgrade() -> None:
    op.drop_column("analyses", "jd_extra")
    op.drop_column("analyses", "jd_missing")
    op.drop_column("analyses", "jd_matched")
    op.drop_column("analyses", "jd_skills")
    op.drop_column("analyses", "jd_grade")
    op.drop_column("analyses", "jd_match_score")
