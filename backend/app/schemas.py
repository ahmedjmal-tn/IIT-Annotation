from pydantic import BaseModel


class TranscribeResponse(BaseModel):
    duration: float
    transcript: str
    transcript_raw: str
