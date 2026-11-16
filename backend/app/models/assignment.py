from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, ForeignKey, Text, Boolean, DateTime # Imports database column types and ForeignKey

from app.models.database import Base

from datetime import datetime

class Assignment(Base):
    __tablename__ = "assignments"

    id : Mapped[int] = mapped_column(primary_key=True)

    # every assignment must belong to a course (1 course can have many assignment)
    course_id : Mapped[int] = mapped_column(
        ForeignKey("courses.id"),
        nullable=False,
    )

    title : Mapped[str] = mapped_column(String(200), nullable=False)

    # Optional longer text description
    description : Mapped[str | None] = mapped_column(Text, nullable=True)

    due_date : Mapped[datetime] = mapped_column(
        DateTime(), #stores the date and time 
        nullable=False,
    )

    is_completed : Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
