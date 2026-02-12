from pydantic import BaseModel


class TranscribeResponse(BaseModel):
    duration: float
    transcript: str
    transcript_raw: str


class DraftResponse(BaseModel):
    id: int
    audio_name: str
    local_path: str | None = None
    cloudinary_url: str | None = None
    status: str
    created_at: str
    message: str
    cloudinary_error: str | None = None
