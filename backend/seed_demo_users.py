"""
Seed demo users with fun red flags for testing
Run: python seed_demo_users.py
"""
from app.core.database import SessionLocal
from app.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"])

demo_users = [
    {
        "email": "alex@demo.com",
        "password": "demo123",
        "name": "Alex",
        "age": 28,
        "bio": "Love hiking and trying new restaurants. Always down for an adventure!",
        "red_flag": "I'm a workaholic and respond to messages at 3 AM",
    },
    {
        "email": "sam@demo.com",
        "password": "demo123",
        "name": "Sam",
        "age": 25,
        "bio": "Artist and coffee enthusiast. My cat is my best friend.",
        "red_flag": "I'm extremely clingy and need constant reassurance",
    },
    {
        "email": "jordan@demo.com",
        "password": "demo123",
        "name": "Jordan",
        "age": 30,
        "bio": "Fitness fanatic. I wake up at 5 AM every single day. No exceptions.",
        "red_flag": "I'm messy and my place looks like a tornado hit it",
    },
    {
        "email": "taylor@demo.com",
        "password": "demo123",
        "name": "Taylor",
        "age": 27,
        "bio": "Bookworm and plant parent. I have 47 houseplants and counting.",
        "red_flag": "I'm jealous and check my partner's phone when they're not looking",
    },
    {
        "email": "riley@demo.com",
        "password": "demo123",
        "name": "Riley",
        "age": 26,
        "bio": "Gamer and tech geek. I can talk about video games for hours.",
        "red_flag": "I'm commitment-phobic and panic at the word 'relationship'",
    },
    {
        "email": "casey@demo.com",
        "password": "demo123",
        "name": "Casey",
        "age": 29,
        "bio": "Foodie and travel blogger. Currently planning my next adventure!",
        "red_flag": "I'm always late. Like, always. Even to important things",
    },
    {
        "email": "morgan@demo.com",
        "password": "demo123",
        "name": "Morgan",
        "age": 24,
        "bio": "Musician and night owl. My peak hours are 10 PM to 2 AM.",
        "red_flag": "I'm terrible with money and spend impulsively",
    },
    {
        "email": "quinn@demo.com",
        "password": "demo123",
        "name": "Quinn",
        "age": 31,
        "bio": "Yoga instructor and minimalist. Less is more, always.",
        "red_flag": "I'm overly critical and point out everything wrong",
    },
    {
        "email": "skylar@demo.com",
        "password": "demo123",
        "name": "Skylar",
        "age": 27,
        "bio": "Photographer and dog lover. My dog comes first, always.",
        "red_flag": "I ghost people when things get too serious",
    },
    {
        "email": "drew@demo.com",
        "password": "demo123",
        "name": "Drew",
        "age": 32,
        "bio": "Chef and perfectionist. Everything must be just right.",
        "red_flag": "I'm passive-aggressive and communicate through memes",
    },
    {
        "email": "blake@demo.com",
        "password": "demo123",
        "name": "Blake",
        "age": 29,
        "bio": "Entrepreneur and startup founder. Work hard, play harder.",
        "red_flag": "I'm always on my phone, even during dates",
    },
    {
        "email": "charlie@demo.com",
        "password": "demo123",
        "name": "Charlie",
        "age": 26,
        "bio": "Teacher and bookworm. I read 3 books a week, minimum.",
        "red_flag": "I'm a serial overthinker and need reassurance constantly",
    },
    {
        "email": "dana@demo.com",
        "password": "demo123",
        "name": "Dana",
        "age": 28,
        "bio": "Nurse and animal rescue volunteer. Saving lives, one at a time.",
        "red_flag": "I cancel plans last minute because I'm exhausted",
    },
    {
        "email": "eden@demo.com",
        "password": "demo123",
        "name": "Eden",
        "age": 24,
        "bio": "Graphic designer and coffee addict. Caffeine is life.",
        "red_flag": "I'm indecisive and change my mind every 5 minutes",
    },
    {
        "email": "finley@demo.com",
        "password": "demo123",
        "name": "Finley",
        "age": 31,
        "bio": "Engineer and puzzle solver. Logic over emotion, always.",
        "red_flag": "I'm emotionally unavailable and hate talking about feelings",
    },
    {
        "email": "gray@demo.com",
        "password": "demo123",
        "name": "Gray",
        "age": 27,
        "bio": "Writer and introvert. I need lots of alone time to recharge.",
        "red_flag": "I disappear for days without warning when I'm overwhelmed",
    },
    {
        "email": "hunter@demo.com",
        "password": "demo123",
        "name": "Hunter",
        "age": 30,
        "bio": "Personal trainer and fitness coach. Let's get those gains!",
        "red_flag": "I'm obsessed with fitness and judge people who don't work out",
    },
    {
        "email": "ivy@demo.com",
        "password": "demo123",
        "name": "Ivy",
        "age": 25,
        "bio": "Botanist and environmental activist. Save the planet!",
        "red_flag": "I'm a picky eater and only eat organic, plant-based food",
    },
    {
        "email": "jayden@demo.com",
        "password": "demo123",
        "name": "Jayden",
        "age": 33,
        "bio": "Lawyer and debate enthusiast. I love winning arguments.",
        "red_flag": "I'm argumentative and turn everything into a debate",
    },
    {
        "email": "kendall@demo.com",
        "password": "demo123",
        "name": "Kendall",
        "age": 26,
        "bio": "Marketing manager and social butterfly. Networking is my superpower.",
        "red_flag": "I'm always busy and prioritize work over relationships",
    },
]

def seed_demo_users():
    db = SessionLocal()
    try:
        print("Seeding demo users...")
        
        for user_data in demo_users:
            # Check if user already exists
            existing = db.query(User).filter(User.email == user_data["email"]).first()
            if existing:
                print(f"User {user_data['email']} already exists, skipping...")
                continue
            
            # Create user
            hashed_password = pwd_context.hash(user_data["password"])
            user = User(
                email=user_data["email"],
                password_hash=hashed_password,
                name=user_data["name"],
                age=user_data["age"],
                bio=user_data["bio"],
                red_flag=user_data["red_flag"],
                photos=[],
            )
            db.add(user)
            print(f"Created user: {user_data['name']} ({user_data['email']})")
        
        db.commit()
        print(f"\n✅ Successfully seeded {len(demo_users)} demo users!")
        print("\nDemo login credentials:")
        print("Email: alex@demo.com (or any user email)")
        print("Password: demo123")
        print("\nAll demo users use password: demo123")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding users: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_demo_users()

