from pathlib import Path
from typing import Tuple

import librosa


def load_audio(path: str, target_sr: int = 16000) -> Tuple[Tuple[float, ...], int, float]:
    audio, sr = librosa.load(path, sr=target_sr, mono=True)
    duration = float(len(audio) / sr) if sr else 0.0
    return audio, sr, duration
