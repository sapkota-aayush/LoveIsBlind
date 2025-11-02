from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.sql import func
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=True)
    bio = Column(Text, nullable=True)
    red_flag = Column(Text, nullable=False)  # User's biggest red flag
    photos = Column(ARRAY(String), default=[])  # Array of photo URLs
    picture = Column(String, nullable=True)  # Main profile picture
    badge = Column(String, nullable=True)  # User's badge/tag
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
