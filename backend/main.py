import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ErrorRequest(BaseModel):
    error_text: str

@app.post("/api/explain")
async def explain_error(req: ErrorRequest):
    text = req.error_text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Zalijepi poruku o grešci.")
    if len(text) > 4000:
        raise HTTPException(status_code=400, detail="Tekst je predug (max 4000 znakova).")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Nedostaje GEMINI_API_KEY u .env.")

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-3.5-flash-lite:generateContent?key={api_key}"
    )
    prompt = (
        "Objasni ovu programsku grešku jednostavno na hrvatskom u 3 kratke točke:\n"
        "1. Uzrok (1 rečenica bez žargona)\n"
        "2. Kako popraviti (konkretan korak)\n"
        "3. Na što paziti idući put\n\n"
        f"Greška:\n{text}"
    )
    payload = {"contents": [{"parts": [{"text": prompt}]}]}

    async with httpx.AsyncClient(timeout=30.0) as client:
        res = await client.post(url, json=payload)

    if res.status_code != 200:
        raise HTTPException(status_code=502, detail="AI servis je vratio grešku.")

    data = res.json()
    try:
        explanation = data["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError):
        raise HTTPException(status_code=502, detail="Neočekivan format odgovora od AI-ja.")

    return {"explanation": explanation}