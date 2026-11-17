import os
from typing import Generator

from dotenv import load_dotenv  # Load .env file
from sqlalchemy import create_engine # Create DB connection engine
from sqlalchemy.orm import Session, sessionmaker # Create/manage DB sessions

load_dotenv() # Load variables from .env
 
# Get DB URL from environment
DATABASE_URL = os.getenv("DATABASE_URL")

# Stop if URL is missing
if DATABASE_URL is None:
    raise RuntimeError("DATABASE_URL is not set")

# engine = manages SQLAlchemy's connection to the database
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True, # Check connection before using it
)

# SessionLocal = creates a factory for making database sessions 
SessionLocal = sessionmaker(
    bind=engine, # Connect sessions to this engine
    autoflush=False,  # Don't automatically flush changes
    autocommit=False, # Require db.commit()
)


def get_db() -> Generator[Session, None, None]:
    # Create a DB session
    db = SessionLocal()

    try:
        yield db  # Give session to FastAPI (yield = function pauses instead of ending)
    finally:
        db.close()  # Always close session