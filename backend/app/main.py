from fastapi import FastAPI

from app.routers import auth

# creates the backend application 
app = FastAPI(title = "Student Assignment Planner")


app.include_router(auth.router)

@app.get("/")
def root():
    return {"message": "Student Assignment Planner API is running" }

@app.get("/health")
def health_check():
    return {"status": "healthy"}