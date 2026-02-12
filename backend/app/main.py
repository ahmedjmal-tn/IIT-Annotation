import os
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .audio import load_audio
from .asr import get_asr
from .drafts import get_draft_service
from .schemas import DraftResponse, TranscribeResponse


app = FastAPI(title="IIT Annotation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/transcribe", response_model=TranscribeResponse)
async def transcribe(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename")

    suffix = Path(file.filename).suffix or ".wav"
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to store upload: {exc}")

    try:
        audio, sr, duration = load_audio(tmp_path, target_sr=16000)
        asr = get_asr()
        result = asr.transcribe(audio, sr)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {exc}")
    finally:
        try:
            os.remove(tmp_path)
        except OSError:
            pass

    return TranscribeResponse(
        duration=duration,
        transcript=result.text_final,
        transcript_raw=result.text_raw,
    )


@app.post("/drafts", response_model=DraftResponse)
async def save_draft(
    file: UploadFile = File(...),
    transcript: str = Form(""),
    transcript_raw: str = Form(""),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename")

    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Empty file")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to read upload: {exc}")

    try:
        drafts = get_draft_service()
        result = drafts.save_draft(
            filename=file.filename,
            content=content,
            transcript=transcript,
            transcript_raw=transcript_raw,
        )
        return DraftResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save draft: {exc}")
