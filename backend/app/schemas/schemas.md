# about
Pydantic schema 
- a Python class used to validate and structure data Entering/Leaving the API
- represents the shape of API requests and responses.

currently planned 3 tables 
users
    id (primary key)
    sjsu_id (unique)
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