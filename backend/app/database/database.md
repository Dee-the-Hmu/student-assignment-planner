# About
connection.py 
- sets up how SQLAlchemy connects to your database
- gives the rest of the Backend a way to create Session(s)

main processes in connection.py
- DATABASE_URL = Tells SQLAlchemy where and how to connect.
- engine = manages SQLAlchemy's connection to the database.
- SessionLocal = creates a factory for making database sessions 