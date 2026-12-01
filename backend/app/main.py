from fastapi import FastAPI

from app.routers import auth, courses, assignments

# creates the backend application 
app = FastAPI(title = "Student Assignment Planner")


app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(assignments.router)

@app.get("/")
def root():
    return {"message": "Student Assignment Planner API is running" }

@app.get("/health")
def health_check():
    return {"status": "healthy"}