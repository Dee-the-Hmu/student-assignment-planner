from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.crud.user import (
    create_user,
    get_user_by_email,
    get_user_by_sjsu_id,
)
from app.schemas.user import UserCreate, UserRead

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
)
def register(user: UserCreate, db: Session = Depends(get_db)):
    if get_user_by_email(db, user.email):
        raise HTTPException(
            status_code=400,
            detail="Email is already registered",
        )

    if get_user_by_sjsu_id(db, user.sjsu_id):
        raise HTTPException(
            status_code=400,
            detail="SJSU ID is already registered",
        )

    return create_user(db, user)