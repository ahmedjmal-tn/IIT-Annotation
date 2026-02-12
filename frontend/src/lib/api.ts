export type TranscribeResponse = {
  duration: number;
  transcript: string;
  transcript_raw: string;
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
