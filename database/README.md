All the files about DB schema belongs to this folder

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
    
I will try to request Canvas Developer Key from the Professor