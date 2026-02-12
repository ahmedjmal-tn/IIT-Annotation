export type TranscribeResponse = {
  duration: number;
  transcript: string;
  transcript_raw: string;
};

export type DraftResponse = {
  id: number;
  audio_name: string;
  local_path?: string | null;
  cloudinary_url?: string | null;
  status: "draft";
  created_at: string;
  message: string;
  cloudinary_error?: string | null;
};

export type Hypothesis = {
  text_raw: string;
  text_clean: string;
  text_marked: string;
  beam_score: number;
  lm_score: number;
  final_score: number;
};

export async function transcribeAudio(file: File): Promise<TranscribeResponse> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("http://localhost:8000/api/transcribe", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Transcription failed");
  }
  return res.json();
}

export async function saveDraft(
  file: File,
  transcript: string,
  transcriptRaw: string
): Promise<DraftResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("transcript", transcript);
  form.append("transcript_raw", transcriptRaw);

  const res = await fetch("http://localhost:8000/drafts", {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Draft save failed");
  }
  return res.json();
}
