from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.core.database import get_db
from app.models.user import User
from app.models.match import Swipe, Match
from app.api.auth import get_current_user
from app.schemas.match import SwipeCreate, Match as MatchSchema

router = APIRouter(prefix="/api/matches", tags=["matches"])

@router.get("/discover")
async def discover_profiles(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get profiles user hasn't swiped on yet - prioritize people who liked you"""
    # Get IDs of users already swiped on
    swiped_ids = db.query(Swipe.swiped_id).filter(Swipe.swiper_id == current_user.id).all()
    swiped_ids = [id[0] for id in swiped_ids]
    
    # Get users who already liked you (they swiped right on you)
    # If they liked you: swiper_id = their_id, swiped_id = your_id, direction = True
    users_who_liked = db.query(Swipe.swiper_id).filter(
        Swipe.swiped_id == current_user.id,
        Swipe.direction == True
    ).all()
    users_who_liked_ids = [id[0] for id in users_who_liked if id[0] not in swiped_ids]
    
    # Get all potential profiles
    all_profiles = db.query(User).filter(
        User.id != current_user.id,
        ~User.id.in_(swiped_ids if swiped_ids else [0])
    ).all()
    
    # Prioritize: users who liked you first, then others
    prioritized = []
    others = []
    
    for profile in all_profiles:
        if profile.id in users_who_liked_ids:
            prioritized.append(profile)
        else:
            others.append(profile)
    
    # Combine: prioritized first, then others
    result = prioritized + others
    
    # Add liked_you flag to each profile
    from app.schemas.user import User as UserSchema
    profiles_with_flag = []
    for profile in result:
        profile_dict = {
            "id": profile.id,
            "email": profile.email,
            "name": profile.name,
            "age": profile.age,
            "bio": profile.bio,
            "red_flag": profile.red_flag,
            "picture": profile.picture,
            "photos": list(profile.photos) if profile.photos else None,
            "badge": profile.badge,
            "created_at": profile.created_at,
            "liked_you": profile.id in users_who_liked_ids
        }
        profiles_with_flag.append(profile_dict)
    
    return profiles_with_flag[skip:skip+limit]

@router.post("/swipe")
async def swipe_profile(
    swipe_data: SwipeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Swipe on a profile (like or pass)"""
    if swipe_data.swiped_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot swipe on yourself")
    
    # Check if already swiped
    existing_swipe = db.query(Swipe).filter(
        Swipe.swiper_id == current_user.id,
        Swipe.swiped_id == swipe_data.swiped_id
    ).first()
    
    # If already swiped, return success without error (idempotent operation)
    if existing_swipe:
        # Check if there's already a match
        existing_match = db.query(Match).filter(
            ((Match.user1_id == current_user.id) & (Match.user2_id == swipe_data.swiped_id)) |
            ((Match.user1_id == swipe_data.swiped_id) & (Match.user2_id == current_user.id))
        ).first()
        return {"matched": existing_match is not None, "already_swiped": True}
    
    # Create swipe
    swipe = Swipe(
        swiper_id=current_user.id,
        swiped_id=swipe_data.swiped_id,
        direction=swipe_data.direction
    )
    db.add(swipe)
    
    # If both users swiped right, create a match
    if swipe_data.direction:  # If current user swiped right
        mutual_swipe = db.query(Swipe).filter(
            Swipe.swiper_id == swipe_data.swiped_id,
            Swipe.swiped_id == current_user.id,
            Swipe.direction == True
        ).first()
        
        if mutual_swipe:
            # Check if match already exists
            existing_match = db.query(Match).filter(
                ((Match.user1_id == current_user.id) & (Match.user2_id == swipe_data.swiped_id)) |
                ((Match.user1_id == swipe_data.swiped_id) & (Match.user2_id == current_user.id))
            ).first()
            
            if not existing_match:
                # Create match
                match = Match(
                    user1_id=min(current_user.id, swipe_data.swiped_id),
                    user2_id=max(current_user.id, swipe_data.swiped_id)
                )
                db.add(match)
                db.commit()
                return {"matched": True, "match_id": match.id}
            else:
                db.commit()
                return {"matched": True, "match_id": existing_match.id}
    
    db.commit()
    return {"matched": False}

@router.get("/matches", response_model=list[MatchSchema])
async def get_matches(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all matches for current user"""
    matches = db.query(Match).filter(
        or_(
            Match.user1_id == current_user.id,
            Match.user2_id == current_user.id
        )
    ).all()
    return matches
