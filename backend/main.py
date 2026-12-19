from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from db.database import init_db
from routes.game import router as game_router
from routes.wiki import router as wiki_router

load_dotenv()

app = FastAPI(title="Brainwave API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await init_db()

@app.get("/")
async def root():
    return {"message": "Brainwave API is running 🧠"}

app.include_router(game_router)
app.include_router(wiki_router)