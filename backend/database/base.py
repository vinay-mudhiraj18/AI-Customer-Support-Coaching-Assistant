"""
SQLAlchemy declarative base and shared metadata.
All ORM models must inherit from Base.
"""

from sqlalchemy.orm import DeclarativeBase, MappedColumn
from sqlalchemy import MetaData

# Consistent naming conventions for constraints — critical for Alembic migrations
NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    """
    Shared base class for all ORM models.
    Applies consistent constraint naming across all tables.
    """
    metadata = MetaData(naming_convention=NAMING_CONVENTION)
