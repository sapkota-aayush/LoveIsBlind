from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api import auth, matches, messages, notifications

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LoveIsBlind API",
    description="Dating app API - Match based on red flags",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(matches.router)
app.include_router(messages.router)
app.include_router(notifications.router)

@app.get("/")
async def root():
    return {"message": "LoveIsBlind API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
