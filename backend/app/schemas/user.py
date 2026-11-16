from pydantic import BaseModel

class UserCreate(BaseModel) : 
    
    sjsu_id: int
    name: str
    email: str
    password: str #TODO: continue here (don't store the password --use a helper function to hash and call that function here)
