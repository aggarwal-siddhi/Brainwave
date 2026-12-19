from fastapi import Body
from typing import Union
from game.engine import compute_mood as _mood
import uuid
import json
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from db.database import get_db
from game.engine import start_game, next_step, apply_answer

router = APIRouter(prefix="/game", tags=["game"])

DB_FILE = os.path.join(os.path.dirname(__file__), "../game/database.json")

def get_char_meta(name: str):
    with open(DB_FILE) as f:
        chars = json.load(f)["characters"]
    return next((c for c in chars if c["name"] == name), {})


class StartGameRequest(BaseModel):
    avatar: str


class AnswerRequest(BaseModel):
    attribute: str
    answer: Union[str, bool, None] = None


class GuessResultRequest(BaseModel):
    correct: bool


@router.post("/start")
async def start_game_route(request: StartGameRequest):
    session_id = str(uuid.uuid4())
    state = start_game()

    db = await get_db()
    try:
        await db.execute(
            """INSERT INTO game_sessions 
               (id, avatar, remaining_candidates, asked_questions, answers)
               VALUES (?, ?, ?, ?, ?)""",
            (
                session_id,
                request.avatar,
                json.dumps(state["candidates"]),
                json.dumps([]),
                json.dumps({})
            )
        )
        await db.commit()
    finally:
        await db.close()

    first = next_step(state["candidates"], [], {})

    return {
        "session_id": session_id,
        "avatar": request.avatar,
        "next": first
    }


@router.post("/{session_id}/answer")
async def answer_question(session_id: str, request: AnswerRequest):
    db = await get_db()
    try:
        async with db.execute(
            "SELECT * FROM game_sessions WHERE id = ?", (session_id,)
        ) as cursor:
            row = await cursor.fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Game session not found")

        if row["status"] != "active":
            raise HTTPException(status_code=400, detail="Game is not active")

        candidates = json.loads(row["remaining_candidates"])
        asked = json.loads(row["asked_questions"])
        answers = json.loads(row["answers"])

        from game.engine import smart_filter as _sf; new_candidates = _sf(request.attribute, request.answer, answers)

        asked.append(request.attribute)
        answers[request.attribute] = request.answer

        # If filtering wiped out all candidates, guess best from previous list
        if len(new_candidates) == 0:
            new_candidates = candidates

        next_action = next_step(new_candidates, asked, answers)

        if next_action["type"] in ("guess", "give_up"):
            # Always try to attach a character on give_up too
            char_name = next_action.get("character") or (new_candidates[0] if new_candidates else None)
            if char_name:
                next_action["character"] = char_name
                next_action["type"] = "guess"
                meta = get_char_meta(char_name)
                next_action["image"] = meta.get("image")
                next_action["description"] = meta.get("description")

        await db.execute(
            """UPDATE game_sessions 
               SET remaining_candidates = ?, asked_questions = ?, answers = ?
               WHERE id = ?""",
            (
                json.dumps(new_candidates),
                json.dumps(asked),
                json.dumps(answers),
                session_id
            )
        )
        await db.commit()

    finally:
        await db.close()

    return {
        "session_id": session_id,
        "candidates_left": len(new_candidates),
        "next": next_action, "mood": _mood(answers, asked)
    }


@router.post("/{session_id}/give_up")
async def give_up(session_id: str):
    db = await get_db()
    try:
        async with db.execute(
            "SELECT * FROM game_sessions WHERE id = ?", (session_id,)
        ) as cursor:
            row = await cursor.fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Game session not found")

        await db.execute(
            "UPDATE game_sessions SET status = ? WHERE id = ?",
            ("given_up", session_id)
        )
        await db.commit()
    finally:
        await db.close()

    return {"session_id": session_id, "status": "given_up"}


@router.post("/{session_id}/guess_result")
async def guess_result(session_id: str, request: GuessResultRequest):
    db = await get_db()
    try:
        async with db.execute(
            "SELECT * FROM game_sessions WHERE id = ?", (session_id,)
        ) as cursor:
            row = await cursor.fetchone()

        if not row:
            raise HTTPException(status_code=404, detail="Game session not found")

        status = "won" if request.correct else "lost"
        await db.execute(
            "UPDATE game_sessions SET status = ? WHERE id = ?",
            (status, session_id)
        )
        await db.commit()
    finally:
        await db.close()

    return {"session_id": session_id, "status": status}


@router.post("/{session_id}/back")
async def go_back(session_id: str):
    from game.engine import _scores, question_for
    db = await get_db()
    try:
        async with db.execute("SELECT * FROM game_sessions WHERE id = ?", (session_id,)) as cursor:
            row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Game session not found")
        asked = json.loads(row["asked_questions"])
        answers = json.loads(row["answers"])
        if not asked:
            raise HTTPException(status_code=400, detail="Nothing to undo")
        attr = asked.pop()
        answers.pop(attr, None)
        scored = _scores(answers)
        names = [n for m, n in scored if m <= scored[0][0] + 1]
        await db.execute(
            "UPDATE game_sessions SET remaining_candidates = ?, asked_questions = ?, answers = ? WHERE id = ?",
            (json.dumps(names), json.dumps(asked), json.dumps(answers), session_id),
        )
        await db.commit()
    finally:
        await db.close()
    return {"session_id": session_id, "candidates_left": len(names),
            "next": {"type": "question", "attribute": attr, "question": question_for(attr)},
            "mood": _mood(answers, asked)}


@router.post("/{session_id}/learn")
async def learn_route(session_id: str, payload: dict = Body(...)):
    from game.engine import learn_character
    name = str(payload.get("name", "")).strip()[:60]
    if not name:
        raise HTTPException(status_code=400, detail="Name required")
    db = await get_db()
    try:
        async with db.execute("SELECT * FROM game_sessions WHERE id = ?", (session_id,)) as cursor:
            row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Game session not found")
        answers = json.loads(row["answers"])
    finally:
        await db.close()
    learn_character(name, answers)
    return {"status": "learned", "name": name}


@router.get("/debug/latest")
async def debug_latest():
    from game.engine import _scores
    db = await get_db()
    try:
        async with db.execute("SELECT * FROM game_sessions ORDER BY rowid DESC LIMIT 1") as cursor:
            row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="No sessions")
        answers = json.loads(row["answers"])
    finally:
        await db.close()
    return {"answers": answers, "top_matches": _scores(answers)[:8]}


@router.post("/{session_id}/reject")
async def reject_guess(session_id: str):
    from game.engine import _scores
    db = await get_db()
    try:
        async with db.execute(
            "SELECT * FROM game_sessions WHERE id = ?", (session_id,)
        ) as cursor:
            row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Game session not found")

        asked = json.loads(row["asked_questions"])
        answers = json.loads(row["answers"])

        rejected = answers.get("__rejected__", [])
        scored = _scores(answers)
        if scored and scored[0][1] not in rejected:
            rejected.append(scored[0][1])
        answers["__rejected__"] = rejected

        scored = _scores(answers)
        best = scored[0][0]
        names = [n for m, n in scored if m <= best + 1]
        next_action = next_step(names, asked, answers)

        if next_action["type"] in ("guess", "give_up"):
            char_name = next_action.get("character") or names[0]
            next_action["character"] = char_name
            next_action["type"] = "guess"
            meta = get_char_meta(char_name)
            next_action["image"] = meta.get("image")
            next_action["description"] = meta.get("description")

        await db.execute(
            "UPDATE game_sessions SET remaining_candidates = ?, answers = ? WHERE id = ?",
            (json.dumps(names), json.dumps(answers), session_id),
        )
        await db.commit()
    finally:
        await db.close()

    return {"session_id": session_id, "candidates_left": len(names), "next": next_action, "mood": _mood(answers, asked)}