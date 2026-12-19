import aiosqlite
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "brainwave.db")

async def get_db():
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    return db

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS game_sessions (
                id TEXT PRIMARY KEY,
                avatar TEXT NOT NULL,
                status TEXT DEFAULT 'active',
                remaining_candidates TEXT NOT NULL,
                asked_questions TEXT DEFAULT '[]',
                answers TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS friend_rooms (
                code TEXT PRIMARY KEY,
                thinker_name TEXT,
                guesser_name TEXT,
                status TEXT DEFAULT 'waiting',
                current_question TEXT,
                questions_asked TEXT DEFAULT '[]',
                answers TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                room_code TEXT NOT NULL,
                thinker_name TEXT NOT NULL,
                guesser_name TEXT NOT NULL,
                questions_count INTEGER DEFAULT 0,
                result TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await db.commit()