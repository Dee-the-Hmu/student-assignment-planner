from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, courses, assignments

# creates the backend application 
app = FastAPI(title = "Student Assignment Planner")

# FastAPI backend allows the frontend to communicate with it.
app.add_middleware(
    CORSMiddleware,  # Add CORS rules to FastAPI
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://d2e2am3pg7smqe.cloudfront.net",
    ],  # Only allow browser requests from these frontends

    allow_credentials=True,
    # Allow credentials such as cookies/auth information

    allow_methods=["*"],
    # Allow all HTTP methods: GET, POST, PUT, DELETE, etc.

    allow_headers=["*"],
    # Allow all request headers, including Authorization for JWT access token we use to authenticate 
)


app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(assignments.router)

@app.get("/")
def root():
    return {"message": "Student Assignment Planner API is running" }

@app.get("/health")
def health_check():
    return {"status": "healthy"}