from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth import Token


from app.core.security import (
    create_access_token,
    verify_password,
)

from app.crud.user import (
    create_user,
    get_user_by_email,
    get_user_by_id,
    get_user_by_sjsu_id,
)

from app.schemas.user import UserCreate, UserRead, UserLogin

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

@router.post(
    "/login", 
    response_model=Token, 
)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = get_user_by_email(db, login_data.email)

    if user is None or not verify_password(login_data.password, user.password_hashed):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            heaaders={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={
            "sub": str(user.id)
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }

# protected endpoint with Depends(get_current_user)
# FastAPI runs get_current_user() first 
# if JWT access_token is valid, the endpoint runs with the current_user object 
@router.get(
    "/me",
    response_model=UserRead,
)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user