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
