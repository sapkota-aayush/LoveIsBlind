from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.schemas.user import User

class SwipeCreate(BaseModel):
    swiped_id: int
    direction: bool  # True = right (like), False = left (pass)

class Match(BaseModel):
    id: int
    user1_id: int
    user2_id: int
    created_at: datetime
    user1: Optional[User] = None
    user2: Optional[User] = None
    
    class Config:
        from_attributes = True
