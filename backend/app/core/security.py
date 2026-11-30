import os # to interact with the OS (to read environment variable)
from pwdlib import PasswordHash # library to securly hash and verify passwords
from datetime import datetime, timedelta, timezone # timedelta → represents a duration, like 30 minutes.

import jwt # PyJWT library (used to create and decode JWT access tokens)
from jwt.exceptions import InvalidTokenError

from dotenv import load_dotenv

# FastAPI security helper that extracts a Bearer token from a request header
from fastapi.security import OAuth2PasswordBearer 

load_dotenv() 


# Secret key used to SIGN JWTs and later VERIFY that they are authentic
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

if JWT_SECRET_KEY is None:
    raise RuntimeError("JWT_SECRET_KEY is not set")

# Cryptographin used with the secret key to sign the JWT
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30; # access token is valid for 30 minutes

# a FastAPI dependency for getting the Bearer token from requests
# FastAPI will look for the JWT in requests like:
# Authorization: Bearer <JWT>
#
# tokenUrl tells FastAPI that /auth/login is where the user gets the token.
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="auth/login"
)

# Uses the recommended secure hashing algorithm 
password_hash = PasswordHash.recommended()  

# plaintext -> hash
def hash_password(password: str) -> str:
    return password_hash.hash(password)  

# compare user input password with the hash 
def verify_password(password: str, hashed_password: str) -> bool:
    return password_hash.verify(password, hashed_password) 

# Data we want stored inside the JWT, usually user identity
def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:

    # Make a copy of the user's data (identity) because we are going to add JWT-specific data.
    token_data = data.copy()

    # If no custom expiration was provided, use 30 minutes
    if expires_delta is None: 
        expires_delta = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    # Calculate when the JWT should expire
    expire = datetime.now(timezone.utc) + expires_delta

     # "exp" is a standard JWT claim meaning expiration time.
    token_data.update({"exp": expire})

    # Create the JWT.
    #
    # token_data      = information stored in the token
    # JWT_SECRET_KEY  = secret used to sign it
    # HS256           = signing algorithm
    #
    # Returns something like:
    # eyJhbGciOiJIUzI1NiIs...
    return jwt.encode(
        token_data,
        JWT_SECRET_KEY,
        algorithm=ALGORITHM,
    )

def decode_access_token(token: str) -> dict | None: 
    try:
        # Verify the JWT signature using our secret key.
        # It also checks things such as the "exp" expiration claim.
        #
        # If valid -> returns the data stored inside the JWT
        return jwt.decode(
            token, 
            JWT_SECRET_KEY, 
            algorithms=[ALGORITHM],
            )
    # if invalid JWT -> PyJWT raises InvalidTokenError
    except InvalidTokenError:
        return None