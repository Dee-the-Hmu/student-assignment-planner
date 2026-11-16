from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String

from app.models.database import Base

"""
inherting from (Declarative) Base allows SQLAlchemy to recognize the class as DB table
"""
class User(Base):
    __tablename__ = "users"

    # Mapped[int] means this column stores integers
    id : Mapped[int] = mapped_column(primary_key=True)
    sjsu_id : Mapped[String] = mapped_column(String(9), unique=True)
    name : Mapped[str] = mapped_column(String(100))
    email : Mapped[str]= mapped_column(unique=True)
    password_hashed : Mapped[str] = mapped_column(String(255), nullable=False)