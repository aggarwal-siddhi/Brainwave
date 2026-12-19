import httpx
from fastapi import APIRouter

router = APIRouter(prefix="/wiki", tags=["wiki"])

@router.get("/character")
async def get_character_info(name: str):
    try:
        async with httpx.AsyncClient() as client:
            summary_res = await client.get(
                "https://en.wikipedia.org/api/rest_v1/page/summary/" + name.replace(" ", "_"),
                timeout=5.0
            )
            if summary_res.status_code != 200:
                return {"image": None, "description": None}

            data = summary_res.json()
            image = data.get("thumbnail", {}).get("source", None)
            description = data.get("extract", None)
            if description and len(description) > 300:
                description = description[:300] + "..."

            return {"image": image, "description": description}
    except Exception:
        return {"image": None, "description": None}