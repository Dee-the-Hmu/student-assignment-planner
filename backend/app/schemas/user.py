from pydantic import BaseModel, EmailStr

# Used when creating/registering a user
class UserCreate(BaseModel): 
    sjsu_id: str
    name: str
    email: EmailStr
    password: str #hash the password in CURD 

# Used when sending user information back to the frontend
class UserRead(BaseModel):
    id: int 
    sjsu_id: str
    name: str
    email: str

    # when reading the DB, we get SQLAlchemy object (ORM model instance), this tells
    # Pydantic to expect ORM instance instead of a dict 
    model_config = {"from_attributes": True} 

# Used when logging in
class UserLogin(BaseModel):
    email: EmailStr
    password: str


