# Student Assignment Planner
Student Assignment Planner is a multi-user web application for organizing courses, assignments, deadlines, and completion status in one place.
## Technology stack
- Frontend: React, TypeScript, Vite, and Lucide React
- Backend: Python, FastAPI, SQLAlchemy, Pydantic, and Uvicorn
- Database: PostgreSQL through Psycopg
- Migrations: Alembic
- Authentication: password hashing with pwdlib and JWT access tokens with PyJWT
- Deployment: AWS CloudFront frontend with a separately hosted FastAPI backend
## Main features
- Register and log in with an SJSU ID, name, email, and password
- View a dashboard with upcoming assignments and course progress
- Create, view, edit, and delete courses
- Create, view, edit, delete, and complete assignments
- Search and filter assignments by course and completion status
- Protect user data so users can access only their own courses and assignments
- Responsive desktop and mobile layouts
## Project structure
```text
backend/       FastAPI application, models, schemas, routes, migrations, and tests
database/      Database documentation
deployment/    Deployment notes
frontend/      React and TypeScript application
```
## Local setup
### Backend
1. Create and activate a Python virtual environment.
2. Install the backend dependencies:
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```
3. Create a .env file in backend/ with environment variables similar to:
   ```text
   DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE
   JWT_SECRET_KEY=REPLACE_WITH_A_SECURE_SECRET
   ```
4. Run the database migration and start the API:
   ```bash
   alembic upgrade head
   uvicorn app.main:app --reload
   ```
The backend is available at http://localhost:8000. FastAPI documentation is available at /docs.
### Frontend
1. In a second terminal, install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create frontend/.env if the backend is not running at the default address:
   ```text
   VITE_API_URL=http://localhost:8000
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
To verify a production build:
```bash
npm run build
```
## API routes and workflows
Authentication routes are /auth/register, /auth/login, and /auth/me.

Courses support POST /courses, GET /courses, GET /courses/{course_id}, PUT /courses/{course_id}, and DELETE /courses/{course_id}.

Assignments support POST /courses/{course_id}/assignments, GET /assignments, GET /courses/{course_id}/assignments, GET /assignments/{assignment_id}, PUT /assignments/{assignment_id}, and DELETE /assignments/{assignment_id}.

Protected routes require an Authorization: Bearer <token> header.
## Testing
From the backend/ directory, run:
```bash
pytest
```
The repository includes 14 FastAPI TestClient tests: 2 authentication tests, 6 course tests, and 6 assignment tests.
## Deployment and test access
The current frontend deployment URL is provided by the deployment owner and should be confirmed before submission. The final submission must include a non-personal test account if login is required. **Important:** Database credentials and JWT secrets must never be placed in this README or committed to GitHub.
Frontend: https://d2e2am3pg7smqe.cloudfront.net/
API: https://dnq3xnffq1qt7.cloudfront.net/
## Known limitations
- The Calendar item is currently marked as planned for a future version.
- Study streak tracking is not implemented yet.
- The final AWS deployment URL and test account must be verified before submission.
## External libraries and resources
- React: https://react.dev/
- Vite: https://vite.dev/
- Lucide React: https://lucide.dev/
- FastAPI: https://fastapi.tiangolo.com/
- SQLAlchemy: https://www.sqlalchemy.org/
- Pydantic: https://docs.pydantic.dev/
- Alembic: https://alembic.sqlalchemy.org/
- pwdlib: https://frankie567.github.io/pwdlib/
- PyJWT: https://pyjwt.readthedocs.io/
- Google Fonts: https://fonts.google.com/
