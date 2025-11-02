from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.message import Message
from app.models.match import Match
from app.api.auth import get_current_user
from app.models.user import User
from app.schemas.message import MessageCreate, Message as MessageSchema

router = APIRouter(prefix="/api/messages", tags=["messages"])

@router.post("/", response_model=MessageSchema)
async def send_message(
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message in a match"""
    # Verify user is part of the match
    match = db.query(Match).filter(Match.id == message_data.match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    if match.user1_id != current_user.id and match.user2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not part of this match")
    
    # Create message
    message = Message(
        match_id=message_data.match_id,
        sender_id=current_user.id,
        content=message_data.content
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    
    return message

@router.get("/match/{match_id}", response_model=list[MessageSchema])
async def get_messages(
    match_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all messages in a match"""
    # Verify user is part of the match
    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    if match.user1_id != current_user.id and match.user2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not part of this match")
    
    messages = db.query(Message).filter(Message.match_id == match_id).order_by(Message.created_at).all()
    return messages
