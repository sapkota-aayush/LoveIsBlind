from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.core.database import get_db
from app.models.user import User
from app.models.match import Swipe, Match
from app.api.auth import get_current_user

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

@router.get("/likes")
async def get_likes_received(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get count of people who liked you (that you haven't matched with yet)"""
    # Get all users who swiped right on you
    likes_received = db.query(Swipe).filter(
        Swipe.swiped_id == current_user.id,
        Swipe.direction == True  # They liked you
    ).all()
    
    # Get all your matches
    your_matches = db.query(Match).filter(
        (Match.user1_id == current_user.id) | (Match.user2_id == current_user.id)
    ).all()
    matched_user_ids = set()
    for match in your_matches:
        matched_user_ids.add(match.user1_id)
        matched_user_ids.add(match.user2_id)
    
    # Count likes from people you haven't matched with
    new_likes = []
    for swipe in likes_received:
        if swipe.swiper_id not in matched_user_ids:
            # Check if you've already swiped on them
            your_swipe = db.query(Swipe).filter(
                Swipe.swiper_id == current_user.id,
                Swipe.swiped_id == swipe.swiper_id
            ).first()
            if not your_swipe:  # You haven't seen/swiped on them yet
                swiper = db.query(User).filter(User.id == swipe.swiper_id).first()
                if swiper:
                    new_likes.append({
                        "user_id": swiper.id,
                        "name": swiper.name,
                        "swiped_at": swipe.created_at.isoformat()
                    })
    
    return {
        "count": len(new_likes),
        "likes": new_likes
    }

