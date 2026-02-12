import os
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[2]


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
