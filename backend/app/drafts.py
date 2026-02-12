from __future__ import annotations

import io
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

import cloudinary
import cloudinary.uploader

from .config import (
    AUDIO_DIR,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_DRAFTS_FOLDER,
    DRAFT_DB_PATH,
)


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _base_name(filename: str) -> str:
    return Path(filename).name


class DraftService:
    def __init__(self) -> None:
        self.audio_dir = AUDIO_DIR
        self.db_path = DRAFT_DB_PATH
        self.audio_dir.mkdir(parents=True, exist_ok=True)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

        self.cloudinary_ready = bool(
            CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET
        )
        if self.cloudinary_ready:
            cloudinary.config(
                cloud_name=CLOUDINARY_CLOUD_NAME,
                api_key=CLOUDINARY_API_KEY,
                api_secret=CLOUDINARY_API_SECRET,
                secure=True,
            )

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS drafts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    audio_name TEXT NOT NULL,
                    local_path TEXT NOT NULL,
                    cloudinary_url TEXT,
                    cloudinary_public_id TEXT,
                    transcript TEXT,
                    transcript_raw TEXT,
                    status TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.commit()

    def save_draft(
        self,
        *,
        filename: str,
        content: bytes,
        transcript: str,
        transcript_raw: str,
    ) -> dict:
        original_name = _base_name(filename)
        if not self.cloudinary_ready:
            raise RuntimeError("Cloudinary is not configured")

        stream = io.BytesIO(content)
        stream.name = original_name

        desired_public_id = Path(original_name).stem or "draft_audio"
        upload_result = cloudinary.uploader.upload(
            stream,
            folder=CLOUDINARY_DRAFTS_FOLDER,
            resource_type="auto",
            public_id=desired_public_id,
            use_filename=False,
            unique_filename=False,
            overwrite=True,
            filename_override=original_name,
            display_name=original_name,
            invalidate=True,
        )
        cloudinary_url = upload_result.get("secure_url")
        cloudinary_public_id = upload_result.get("public_id")

        created_at = _utc_now()
        status = "draft"
        local_path = ""

        with self._connect() as conn:
            cursor = conn.execute(
                """
                INSERT INTO drafts (
                    audio_name,
                    local_path,
                    cloudinary_url,
                    cloudinary_public_id,
                    transcript,
                    transcript_raw,
                    status,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    original_name,
                    str(local_path),
                    cloudinary_url,
                    cloudinary_public_id,
                    transcript,
                    transcript_raw,
                    status,
                    created_at,
                ),
            )
            conn.commit()
            draft_id = int(cursor.lastrowid)

        return {
            "id": draft_id,
            "audio_name": original_name,
            "local_path": str(local_path),
            "cloudinary_url": cloudinary_url,
            "status": status,
            "created_at": created_at,
            "message": "Draft saved",
            "cloudinary_error": None,
        }


_DRAFTS: DraftService | None = None


def get_draft_service() -> DraftService:
    global _DRAFTS
    if _DRAFTS is None:
        _DRAFTS = DraftService()
    return _DRAFTS
