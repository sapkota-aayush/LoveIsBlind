from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.schemas.user import User

class MessageCreate(BaseModel):
    match_id: int
    content: str

class Message(BaseModel):
    id: int
    match_id: int
    sender_id: int
    content: str
    read: bool
    created_at: datetime
    sender: Optional[User] = None
    
    class Config:
        from_attributes = True
