from pydantic import BaseModel 

class CourseCreate(BaseModel):
    name: str
    code: str

class CourseRead(BaseModel): 
    id: int
    user_id: int
    name: str
    code : str

    model_config = {"from_attributes": True}

class CourseUpdate(BaseModel):
    name: str | None = None
    code: str | None = None