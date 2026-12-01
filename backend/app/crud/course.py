from sqlalchemy.orm import Session
from sqlalchemy import select, func

from app.models.course import Course
from app. schemas.course import CourseCreate, CourseUpdate

def create_course(db: Session, course : CourseCreate, user_id: int)-> Course:
    db_course = Course(
        user_id=user_id,
        name=course.name,
        code=course.code
    )
    db.add(db_course)
    db.commit()
    db.refresh(db_course)

    return db_course


def get_courses_by_user_id(db: Session, user_id: int) -> list[Course]: 
    statement = select(Course).where(
        Course.user_id == user_id
    )
    # Returns Course objects
    return db.scalars(statement).all() # all() = Converts results into a list


def get_course_by_id(db: Session, course_id: int, user_id: int) -> Course | None:
    statement = select(Course).where(
        Course.id == course_id,
        Course.user_id == user_id,  # Prevents access to another user's course
    )
    return db.scalar(statement)


def update_course(db: Session, course_id: int, user_id: int, course_data: CourseUpdate) -> Course | None:
    db_course = get_course_by_id(db, course_id, user_id)

    if db_course is None:
        return None 

    # Includes only fields the client actually sent
    # model_dump = convert Pydantic object → dictionary
    update_data = course_data.model_dump(
        exclude_unset=True, # Only include fields the user actually sent.
        exclude_none=True, # Also remove fields whose value is explicitly None
    )

    # Updates the SQLAlchemy object
    # iterate the dict
    for field, value in update_data.items():
        setattr(db_course, field, value)

    db.commit()
    db.refresh(db_course)

    return db_course


def delete_course(db: Session, course_id: int, user_id: int) -> bool:
    db_course = get_course_by_id(db, course_id, user_id)

    if db_course is None:
        return False

    db.delete(db_course)
    db.commit()

    return True


def get_course_by_name_and_code(db: Session, 
                                user_id: int, 
                                name: str, 
                                code: str) -> Course | None:
    statement = select(Course).where(
        Course.user_id == user_id,
        func.lower(func.trim(Course.name)) == name.strip().lower(),
        func.lower(func.trim(Course.code)) == code.strip().lower(),
    )

    return db.scalar(statement)