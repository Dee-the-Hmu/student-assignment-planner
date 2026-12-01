# about
FastAPI endpoints and routers 

auth.py → register and login endpoints
    - POST /auth/register = Creates a user and stores the hashed password.
    - POST /auth/login = Verifies the email/password and returns a JWT access token
    - GET /auth/me = Uses the JWT token to return the currently logged-in user
    - POST /auth/logout = user logout
    
courses.py → course create/read/update/delete endpoints
    - POST /courses = to add a course
    - GET /courses = to get the user's courses
    - GET /courses/id = to get a course with id
    - PUT /courses/id = to edit a course 
    - DELETE /courses/id = to delete a course

assignments.py → assignment create/read/update/delete endpoints
    - POST /courses/{course_id}/assignments = to add an assignment
    - GET /assignment = to get all of the user's assignment
    - GET /courses/{course_id}/assignments = get the assignments of a user's specific course
    - GET /assignments/{assignment_id} = to get an assignment by its id
    - PUT /assignments/{assignment_id} = to update an assignment
    - DELETE /assignments/{assignment_id} 
    