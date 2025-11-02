# LoveIsBlind - Red Flags Dating App

A dating app where users match based on accepting each other's biggest red flag.

## 🎯 Concept

Users create profiles highlighting their biggest red flag. Matching happens when both users accept each other's red flags, promoting transparency and compatibility.

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (React 19, TypeScript, Tailwind CSS)
- **Backend**: FastAPI (Python 3.9+)
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy

## 📁 Project Structure

```
LoveIsBlind/
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── api/      # API routes (auth, matches, messages)
│   │   ├── models/   # Database models (User, Match, Message, Swipe)
│   │   ├── schemas/  # Pydantic schemas
│   │   └── core/     # Core config and database
│   ├── init_db.py    # Initialize database tables
│   └── requirements.txt
├── frontend/         # Next.js application
│   ├── app/          # Next.js app directory (pages)
│   ├── components/   # React components
│   ├── contexts/     # React contexts (Auth)
│   └── lib/          # Utilities (API client, types)
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL (already installed and database created)

### Backend Setup

1. Create virtual environment:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file:
```bash
# backend/.env
DATABASE_URL=postgresql://voicepodcast@localhost:5432/loveisblind
SECRET_KEY=your-secret-key-minimum-32-characters-long-change-this
ACCESS_TOKEN_EXPIRE_MINUTES=43200
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

4. Initialize database:
```bash
python init_db.py
```

5. Start server:
```bash
uvicorn app.main:app --reload
```

Backend runs on: http://localhost:8000

### Frontend Setup

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Create `.env.local` file:
```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. Start development server:
```bash
npm run dev
```

Frontend runs on: http://localhost:3000

## 📝 Features (V1)

✅ User registration and login (email/password)  
✅ Profile creation with **red flag** (required)  
✅ Browse and swipe on profiles  
✅ Matching when both users swipe right  
✅ Real-time messaging between matches  
✅ View matches and profile  

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Matching
- `GET /api/matches/discover` - Get profiles to swipe (excludes already swiped)
- `POST /api/matches/swipe` - Swipe on profile (like/pass)
- `GET /api/matches/matches` - Get all matches

### Messaging
- `POST /api/messages/` - Send message
- `GET /api/messages/match/{id}` - Get messages in a match

## 🧪 Testing

See [TESTING.md](./TESTING.md) for detailed testing instructions.

Quick test flow:
1. Register 2 test accounts
2. Login as user 1
3. Swipe on user 2's profile
4. Login as user 2
5. Swipe right on user 1 → Match!
6. Send messages

## 📦 Database Schema

- **users**: id, email, password_hash, name, age, bio, red_flag, photos, picture
- **swipes**: id, swiper_id, swiped_id, direction, created_at
- **matches**: id, user1_id, user2_id, created_at
- **messages**: id, match_id, sender_id, content, read, created_at

## 🎨 Key Features

- **Red Flag Focus**: Every profile prominently displays the user's biggest red flag
- **Transparent Matching**: Both users must accept each other's red flag to match
- **Simple Interface**: Clean, modern UI with Tailwind CSS
- **Real-time Messaging**: Poll-based message updates

## 🔄 Next Steps (Future Versions)

- Photo upload
- Profile editing
- Push notifications
- OAuth integration (Google, Facebook)
- Advanced matching algorithms
- Red flag categories/tags

## 📄 License

MIT