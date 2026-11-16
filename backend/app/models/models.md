# about
SQLAlchemy 
- is used to interact with a Database using Python Objects and queries  
- maps Python classes to DB tables
- maps Python objects to DB rows 

SQLAlchemy model class = DB table
- model class attribute =  DB column 
- model instance = 1 DB row 

currently planned 3 tables 
users
    id (primary key)
    sjsu-id (unique)
    name
    email (must be unique)
    password HASHED (authentication)
courses
    id (primary key)
    user_id (foreign key to users.id)
    name
    code (course code such as CS 174)
assignments 
    id (primary key)
    course_id (foreign key to courses.id)
    title 
    description (optional)
    due_date 
    is_completed (default false)