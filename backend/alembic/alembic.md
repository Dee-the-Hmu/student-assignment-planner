# About 
Alembic = database migration tool for SQLAlchemy
- SQLAlchemy knows what the database should look like
- changing the Python model does not automatically update an existing database.
- need to use Alembic

Brief Explanation
- alembic.ini →  (main Alembic configuration file)
    - contains settings Alembic needs
- alembic/env.py → connects Alembic to YOUR app/database/models
- alembic/versions/ → stores each database change 
    - where migration files go 
    - Each file represents a change to your database schema

syntax 
- alembic upgrade head = means apply all migrations up to the newest version
- 