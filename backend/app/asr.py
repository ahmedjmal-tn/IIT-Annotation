from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

import torch
from peft import PeftModel
from transformers import WhisperForConditionalGeneration, WhisperProcessor

from .config import DEVICE, WHISPER_BASE_MODEL, WHISPER_LORA_PATH, WHISPER_TRANSCRIBE_LANGUAGE


@dataclass
class TranscriptionResult:
    text_raw: str
    text_final: str


class ASRService:
    def __init__(self) -> None:
        self.device = self._resolve_device()
        self.processor = WhisperProcessor.from_pretrained(WHISPER_BASE_MODEL)

        base = WhisperForConditionalGeneration.from_pretrained(
            WHISPER_BASE_MODEL,
            torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
        )
        lora = PeftModel.from_pretrained(base, WHISPER_LORA_PATH)
        self.model = lora.merge_and_unload()

        # Force Arabic transcription mode to avoid English translation outputs.
        self.model.generation_config.forced_decoder_ids = self.processor.get_decoder_prompt_ids(
            language=WHISPER_TRANSCRIBE_LANGUAGE,
            task="transcribe",
        )
        self.model.generation_config.suppress_tokens = None
        self.model.generation_config.max_length = None
        self.model.generation_config.begin_suppress_tokens = None

        self.model.to(self.device)
        self.model.eval()

    def _resolve_device(self) -> str:
        if DEVICE in {"cpu", "cuda"}:
            return DEVICE
        return "cuda" if torch.cuda.is_available() else "cpu"

    def transcribe(self, audio, sampling_rate: int) -> TranscriptionResult:
        inputs = self.processor.feature_extractor(
            audio,
            sampling_rate=sampling_rate,
            return_tensors="pt",
        )
        input_features = inputs.input_features.to(self.device)

        with torch.no_grad():
            predicted_ids = self.model.generate(
                input_features,
                max_new_tokens=256,
                temperature=0.0,
                forced_decoder_ids=self.model.generation_config.forced_decoder_ids,
            )

        text = self.processor.tokenizer.decode(
            predicted_ids[0],
            skip_special_tokens=True,
        ).strip()

        return TranscriptionResult(text_raw=text, text_final=text)


_ASR: Optional[ASRService] = None


def get_asr() -> ASRService:
    global _ASR
    if _ASR is None:
        _ASR = ASRService()
    return _ASR
