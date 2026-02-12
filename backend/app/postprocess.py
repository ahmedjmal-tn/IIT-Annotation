import re
from typing import List, Optional

try:
    from camel_tools.utils.dediac import dediac_ar
    from camel_tools.utils.normalize import (
        normalize_alef_ar,
        normalize_alef_maksura_ar,
        normalize_teh_marbuta_ar,
        normalize_unicode,
    )
except Exception:  # pragma: no cover - optional dependency
    dediac_ar = None
    normalize_unicode = None
    normalize_alef_ar = None
    normalize_alef_maksura_ar = None
    normalize_teh_marbuta_ar = None

try:
    import kenlm
except Exception:  # pragma: no cover - optional dependency
    kenlm = None


LATIN_RE = re.compile(r"[A-Za-z]+")


def camel_arclean(text: str) -> str:
    if not text:
        return text
    if normalize_unicode is None:
        return text
    cleaned = normalize_unicode(text)
    cleaned = normalize_alef_ar(cleaned)
    cleaned = normalize_alef_maksura_ar(cleaned)
    cleaned = normalize_teh_marbuta_ar(cleaned)
    cleaned = dediac_ar(cleaned)
    return cleaned


def mark_foreign(text: str) -> str:
    if not text:
        return text
    tokens = text.split()
    marked = []
    for token in tokens:
        if LATIN_RE.search(token):
            marked.append(f"@@LAT@@{token}@@LAT@@")
        else:
            marked.append(token)
    return " ".join(marked)


class KenLMRescorer:
    def __init__(self, model_path: str) -> None:
        self.model_path = model_path
        self.model = None
        if model_path and kenlm is not None:
            try:
                self.model = kenlm.Model(model_path)
            except Exception:
                self.model = None

    def score(self, text: str) -> float:
        if not self.model or not text:
            return 0.0
        try:
            return float(self.model.score(text, bos=True, eos=True))
        except Exception:
            return 0.0

    def score_many(self, texts: List[str]) -> List[float]:
        return [self.score(t) for t in texts]
