from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    decode_access_token, # verifies the JWT access token and gets its payload (user's info/identity)
    oauth2_scheme,    # Extracts JWT from: Authorization: Bearer <token>
)
from app.crud.user import get_user_by_id
from app.database.connection import get_db
from app.models.user import User


# FastAPI gets the JWT from the Authorization header and stores the JWT string in "token"
def get_current_user(
    token: str = Depends(oauth2_scheme), # FastAPI gets token from request 
    db: Session = Depends(get_db),
) -> User:

     # Error returned if the JWT cannot prove who the user is.
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Verify the JWT's signature/expiration and decode its payload.
    # Example payload:
    # {
    #     "sub": "5",
    #     "exp": ...
    # }
    payload = decode_access_token(token)

    #  invalid payload -> reject 
    if payload is None:
        raise credentials_exception

    # "sub" = subject, a standard JWT claim.
    # We stored the user's ID here when creating the JWT.
    user_id = payload.get("sub")

    if user_id is None:
        raise credentials_exception

    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        raise credentials_exception

    # JWT says which user is making the request.
    # Now retrieve that actual user from the database.
    user = get_user_by_id(db, user_id)

    if user is None:
        raise credentials_exception

    # Authentication succeeded: return the logged-in user.
    return user