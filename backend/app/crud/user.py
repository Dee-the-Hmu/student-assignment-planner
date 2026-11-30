from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.user import User 
from app.schemas.user import UserCreate

from app.core.security import hash_password

def create_user(db: Session, user : UserCreate) -> User:
    password_hashed = hash_password(user.password)

    db_user = User(
        sjsu_id=user.sjsu_id,
        name=user.name,
        email=user.email,
        password_hashed=password_hashed
    )

    db.add(db_user) #stage the change
    db.commit()
    db.refresh(db_user) #reloads db_user from the DB after the commit(contains the db generated values like id)

    # Return the created SQLAlchemy object
    return db_user

def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.scalar(
        select(User).where(User.id == user_id)
    )

def get_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(
        select(User).where(User.email == email)
    )

def get_user_by_sjsu_id(db: Session, sjsu_id: str) -> User | None:
    return db.scalar(
        select(User).where(User.sjsu_id == sjsu_id)
    )