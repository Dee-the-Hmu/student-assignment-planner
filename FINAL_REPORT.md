# CS 174 Team Web Application Final Report

## Student Assignment Planner
### 1. Intended audience and problem statement
Student Assignment Planner is designed for college students who manage assignments across multiple courses. Students often need to track different deadlines, course requirements, and completion status at the same time. Without a centralized system, an assignment can be forgotten, submitted late, or completed without a clear view of the student's overall workload.
The application addresses this problem by providing one authenticated workspace for courses, assignments, deadlines, and completion status. The intended audience is students who need a simple way to organize their academic work and see upcoming responsibilities at a glance.
### 2. Technology and application architecture
The application uses a React and TypeScript frontend built with Vite and a Python FastAPI backend. The frontend communicates with the backend through JSON REST API requests. The backend uses SQLAlchemy for database access, Pydantic models for request and response validation, and Alembic for schema migrations. The final backend configuration uses a PostgreSQL-compatible database through Psycopg.
The application is organized into separate frontend, backend, database, and deployment areas. The frontend contains the page components, responsive styles, and API client modules. The backend separates routers, CRUD operations, database models, schemas, security helpers, and tests. This separation keeps the user interface, request handling, data access, and validation responsibilities organized.
### 3. Application features and workflows
The application supports the following user-facing workflows:
- **Registration and login:** A student registers with an SJSU ID, name, email, and password, then logs in to receive a JWT access token.
- **Dashboard:** The dashboard displays the current user's upcoming assignments, active and completed assignment counts, due-this-week information, and course progress.
- **Course management:** A logged-in user can create, retrieve, update, and delete courses.
- **Assignment management:** A logged-in user can create, retrieve, update, delete, and mark assignments as completed.
- **Search and filtering:** The Assignments page supports searching by assignment information and filtering by course and completion status.
- **Responsive interface:** The React interface provides desktop and mobile layouts, including a mobile navigation menu and page navigation controls.
The main API routes are:
| Area | Routes |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Courses | `POST /courses`, `GET /courses`, `GET/PUT/DELETE /courses/{course_id}` |
| Assignments | `POST /courses/{course_id}/assignments`, `GET /assignments`, `GET /courses/{course_id}/assignments`, `GET/PUT/DELETE /assignments/{assignment_id}` |

### 4. Data model
The relational data model contains three main tables: users, courses, and assignments.
The users table stores the user's database ID, SJSU ID, name, email, and hashed password. The database requires the SJSU ID and email to be unique. The courses table stores a course ID, the owning user's ID, course name, and course code. The assignments table stores an assignment ID, its course ID, title, optional description, due date, and completion status.
The relationship between users and courses is one-to-many: one user can own multiple courses, while each course belongs to one user. The relationship between courses and assignments is also one-to-many: one course can contain multiple assignments, while each assignment belongs to one course. Foreign keys preserve these relationships and allow the backend to verify ownership before returning or changing records.
### 5. Server-side processing, validation, and error handling
The backend processes registration, login, course requests, and assignment requests through FastAPI routes. Pydantic schemas validate request and response data, including email formats, required fields, dates, and the expected data types. The backend returns meaningful HTTP errors for invalid credentials, duplicate courses, missing resources, invalid ownership, and unauthorized requests.
The frontend displays loading states and error messages when API requests fail. Course and assignment forms require the appropriate fields before submission. Delete operations require confirmation before the request is sent. The API client converts unsuccessful responses into frontend errors so the user receives feedback instead of an unexplained failure.
### 6. Security decisions
Passwords are hashed with `pwdlib` before they are stored. The API never returns a user's plaintext password or password hash. After a successful login, the backend creates a JWT access token signed with the HS256 algorithm. Tokens expire after 30 minutes. The frontend stores the access token locally and sends it to protected endpoints using the `Authorization: Bearer <token>` header.
Protected endpoints obtain the current user from the token. Course and assignment queries include the authenticated user's ID, which prevents one user from reading or modifying another user's records. When an assignment is created, the backend first verifies that its course belongs to the logged-in user.
The database connection string and JWT secret are loaded from environment variables rather than committed to the repository. CORS is configured to allow the approved frontend origins. Database credentials, JWT secrets, and private server information should not be included in the final report or public source files.
### 7. Testing and reliability
The backend includes 14 FastAPI TestClient tests: 2 authentication tests, 6 course tests, and 6 assignment tests. Authentication tests cover registration, login, JWT-protected access to the current-user endpoint, and protection of password information. Course tests cover creation, retrieval, update, deletion, duplicate-course rejection, and a not-found response after deletion. Assignment tests cover creation, retrieval by user and course, retrieval by ID, updating, completion status, deletion, and not-found behavior.
The team also performed manual checks of the main workflows, including registration, login, navigation, course CRUD, assignment CRUD, completion controls, invalid input, authorization, and responsive layouts. Before submission, the team should verify the final deployed URL using a non-personal test account.
### 8. Deployment and known limitations
The frontend is hosted through AWS CloudFront and communicates with the FastAPI backend through a build-time API URL. The final submission should include the confirmed deployed application URL and a non-personal test account for the instructor.
The Calendar item is currently planned for a future version, and study streak tracking is not implemented. The application focuses on the required course and assignment workflows rather than providing a complete calendar or notification system. The team should update this section if the final deployment introduces additional limitations.
### 9. Member contributions
- **Dee:** Backend implementation, AWS hosting, GitHub branch management, and merge coordination.
- **Amy:** Backend implementation, testing and debugging, and final report support.
- **Mari:**  React and TypeScript frontend pages and UI, including the Login/Register, Dashboard, Courses, and Assignments experiences; responsive layout and user interactions; testing and debugging; documentation and project coordination.
- **Xuan:** Database design, frontend/backend integration, and final report support.
The team collaborated during integration and testing so that the frontend, backend, database, and deployment configuration worked together as one application.
### 10. External libraries and resources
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

  
The team should add any additional external examples, generated assets, or development assistance required by the course's disclosure policy before submitting the final report.





