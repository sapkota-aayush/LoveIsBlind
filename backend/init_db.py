"""
Initialize database - creates tables if they don't exist
Run this once: python init_db.py
"""
from app.core.database import engine, Base
from app.models import User

def init_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

if __name__ == "__main__":
    init_db()
