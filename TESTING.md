# Testing Guide - LoveIsBlind V1

## Setup Instructions

### 1. Database Setup
The database `loveisblind` is already created. Just initialize the tables:

```bash
cd backend
python3 init_db.py
```

### 2. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env`:
```env
DATABASE_URL=postgresql://voicepodcast@localhost:5432/loveisblind
SECRET_KEY=your-secret-key-minimum-32-characters-long-change-this
ACCESS_TOKEN_EXPIRE_MINUTES=43200
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

Start backend:
```bash
uvicorn app.main:app --reload
```

Backend will run on: http://localhost:8000

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start frontend:
```bash
npm run dev
```

Frontend will run on: http://localhost:3000

## Testing Flow

### 1. Register Users
- Go to http://localhost:3000/register
- Create at least 2 test accounts:
  - User 1: Email, name, **red flag** (required), optional age/bio
  - User 2: Different email, name, **red flag**

### 2. Login
- Login as User 1
- You'll be redirected to `/discover`

### 3. Discover & Swipe
- Browse profiles on `/discover`
- See their **red flag** prominently displayed
- Swipe right (Like) or left (Pass)
- If both users swipe right → **MATCH!**

### 4. View Matches
- Go to `/matches` to see all your matches
- Click on a match to start chatting

### 5. Messaging
- On `/messages/{match_id}`, send messages
- Messages update in real-time (polls every 2 seconds)

### 6. Profile
- View your profile on `/profile`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (requires auth)

### Matching
- `GET /api/matches/discover` - Get profiles to swipe
- `POST /api/matches/swipe` - Swipe on profile
- `GET /api/matches/matches` - Get all matches

### Messaging
- `POST /api/messages/` - Send message
- `GET /api/messages/match/{id}` - Get messages in match

## Test Checklist

- [ ] Register new account
- [ ] Login successfully
- [ ] View discover page with profiles
- [ ] Swipe right on a profile
- [ ] Swipe left on a profile
- [ ] Create match (both users swipe right)
- [ ] View matches page
- [ ] Send messages
- [ ] Receive messages
- [ ] View profile page
- [ ] Logout

## Notes

- Red flags are **required** - users must enter their biggest red flag
- Matching happens automatically when both users swipe right
- Messages poll every 2 seconds for new messages
- All endpoints require JWT authentication (except register/login)
