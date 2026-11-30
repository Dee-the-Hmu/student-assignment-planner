from fastapi import FastAPI

# creates the backend application 
app = FastAPI(title = "Student Assignment Planner")

@app.get("/")
def root():
    return {"message": "Student Assignment Planner API is running" }

@app.get("/health")
def health_check():
    return {"status": "healthy"}