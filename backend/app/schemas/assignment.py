from pydantic import BaseModel
from datetime import datetime


class AssignmentCreate(BaseModel):
    title: str
    description: str | None = None
    due_date: datetime


class AssignmentUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    due_date: datetime | None = None
    is_completed: bool | None = None


class AssignmentRead(BaseModel):
    id: int
    course_id: int
    title: str
    description: str | None
    due_date: datetime
    is_completed: bool

    model_config = {"from_attributes": True}