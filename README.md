# IIT Annotation

Full-stack web app for audio annotation with Whisper LoRA, a glassmorphic UI, and JSON/CSV exports.

## Structure
- `frontend/` React + Vite + Tailwind + Framer Motion
- `backend/` FastAPI + Transformers + PEFT
- `best_model/` LoRA adapter weights (already present)

## Requirements
- Node.js 18+ (Node 22 is fine)
- Python 3.10-3.13 recommended (Torch is not available for Python 3.14 yet)
- `ffmpeg` for mp3/m4a decoding (librosa needs it on Windows)

## Backend setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `.env` from `.env.example` and update if needed:

```powershell
copy .env.example .env
```

By default `WHISPER_LORA_PATH=best_model` points to `.\best_model` at repo root.

Cloudinary + drafts storage settings in `.env`:
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_DRAFTS_FOLDER=iit_annotation/drafts`
- `AUDIO_DIR=Audio`

Start the API:

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Frontend setup

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API behavior
- Single transcription output only
- No language selector in UI (backend default language prompt: `arabic`)
- No N-best hypotheses
- No camel post-processing
- `POST /drafts` uploads audio to Cloudinary only (folder `iit_annotation/drafts`) and stores metadata/status in SQLite (`status="draft"`).

## UI features
- Premium dashboard layout with stepper (`Upload -> Preview -> Correction`)
- Theme toggle with light/dark mode persistence
- `Learn More` modal guide with animated dialog
- Audio player with waveform, seek bar, speed presets, volume, and keyboard play/pause (`Space`)
- Draft action (`Enregistrer en brouillon`) from preview and correction steps
- After `Enregistrer en brouillon`, the current audio is cleared and UI returns to upload mode
- Transcript editor supports Arabic/French typing with:
  - `dir="auto"` and Arabic-friendly fonts (`Cairo`, `Amiri`)
  - Built-in Arabic virtual keyboard (`simple-keyboard`)
  - Keyboard shortcuts: `Ctrl+S` (save draft), `Ctrl+Enter` (open export)

## Export format
JSON is exported as:
```
[
  {
    "end": 11.96556,
    "start": 0,
    "transcript": "...",
    "transcript_raw": "..."
  }
]
```
The file name matches the uploaded audio file base name.

## Notes
- The export filename matches the uploaded audio filename.
- Local drafts database is created at `Audio/drafts.db`.
