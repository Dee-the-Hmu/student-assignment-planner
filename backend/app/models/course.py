from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, ForeignKey

from app.models.database import Base

class Course(Base):
    __tablename__ = "courses"

    id : Mapped[int] = mapped_column(primary_key=True)

    # ForeignKey("users.id") connects this column to users.id
    # nullable=False means every course must belong to a user
    user_id : Mapped[int] = mapped_column(
        ForeignKey("users.id"), 
        nullable=False,
    )

    name : Mapped[str] = mapped_column(String(200))
    code : Mapped[str] = mapped_column(String(20))