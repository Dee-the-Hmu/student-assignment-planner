from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.assignment import Assignment
from app.schemas.assignment import AssignmentCreate, AssignmentUpdate

from app.models.course import Course


def create_assignment(db: Session, assignment: AssignmentCreate, course_id: int, user_id: int) -> Assignment | None:
    # **Make sure the course belongs to the logged-in user**
    course = db.scalar(
        select(Course).where(
            Course.user_id == user_id,
            Course.id == course_id,
        )
    )
    if course is None:
        return None

    db_assignment = Assignment(
        course_id=course_id,
        title=assignment.title,
        description=assignment.description,
        due_date=assignment.due_date,
    )
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)

    return db_assignment


def get_assignments_by_user_id(db: Session, user_id: int) -> list[Assignment]:
    statement = (
        select(Assignment)
        .join(Course, Assignment.course_id == Course.id) # Join assignments to courses using the foreign key
        .where(Course.user_id == user_id) # Only keep assignments whose course belongs to this user
        .order_by(Assignment.due_date) #sort by due date (earliest first)
    )
    return db.scalars(statement).all()


def get_assignments_by_course_id(db: Session, course_id: int, user_id: int) -> list[Assignment]:
    statement = (
        select(Assignment)
        .join(Course, Assignment.course_id == Course.id)
        .where(
            Course.user_id == user_id, # Prevents access to another user's assignment (Only keep assignments whose course belongs to this user)
            Assignment.course_id == course_id, # Only keep assignments whose course == course_id
        )
        .order_by(Assignment.due_date)
    )
    return db.scalars(statement).all()


def get_assignment_by_id(db: Session, assignment_id: int, user_id: int) -> Assignment | None:
    statement = (
        select(Assignment)
        .join(Course, Assignment.course_id == Course.id)
        .where(
            Course.user_id == user_id,  # Prevents access to another user's assignment
            Assignment.id == assignment_id, 
        )
    )
    return db.scalar(statement)


def update_assignment(db: Session, assignment_id: int, user_id: int, assignment_data: AssignmentUpdate) -> Assignment | None:
    db_assignment = get_assignment_by_id(db, assignment_id, user_id)

    if db_assignment is None:
        return None

    # Only update fields included in the request
    update_data = assignment_data.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    for field, value in update_data.items():
        setattr(db_assignment, field, value) # syntax = setattr(object, attribute_name, value)
    db.commit()
    db.refresh(db_assignment)

    return db_assignment


def delete_assignment(db: Session, assignment_id: int, user_id: int) -> bool:
    db_assignment = get_assignment_by_id(db, assignment_id, user_id)

    if db_assignment is None:
        return False

    db.delete(db_assignment)
    db.commit()

    return True