import os
from pathlib import Path

try:
    from dotenv import load_dotenv
except Exception:  # pragma: no cover
    load_dotenv = None


ROOT_DIR = Path(__file__).resolve().parents[2]
if load_dotenv is not None:
    load_dotenv(ROOT_DIR / "backend" / ".env")


def _resolve_path(value: str) -> str:
    if not value:
        return ""
    path = Path(value)
    if not path.is_absolute():
        path = (ROOT_DIR / path).resolve()
    return str(path)


WHISPER_BASE_MODEL = os.getenv("WHISPER_BASE_MODEL", "openai/whisper-small")
WHISPER_LORA_PATH = _resolve_path(os.getenv("WHISPER_LORA_PATH", "best_model"))
WHISPER_TRANSCRIBE_LANGUAGE = os.getenv("WHISPER_TRANSCRIBE_LANGUAGE", "arabic").strip().lower()

DEVICE = os.getenv("DEVICE", "").strip().lower()

# Draft storage
AUDIO_DIR = Path(_resolve_path(os.getenv("AUDIO_DIR", "Audio")))
DRAFT_DB_PATH = Path(_resolve_path(os.getenv("DRAFT_DB_PATH", str(AUDIO_DIR / "drafts.db"))))

# Cloudinary (defaults taken from provided project config)
CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "dea3u12iy")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "941636968294415")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "PU9RyHw9gymlCQNte30ubAIeKuI")
CLOUDINARY_DRAFTS_FOLDER = os.getenv("CLOUDINARY_DRAFTS_FOLDER", "iit_annotation/drafts")
