# about
FastAPI endpoints and routers 

auth.py → register and login endpoints
    - POST /auth/register = Creates a user and stores the hashed password.
    - POST /auth/login = Verifies the email/password and returns a JWT access token
    - GET /auth/me = Uses the JWT token to return the currently logged-in user.
courses.py → course create/read/update/delete endpoints
assignments.py → assignment create/read/update/delete endpoints