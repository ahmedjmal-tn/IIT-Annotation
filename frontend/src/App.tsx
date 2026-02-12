import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { DropzoneCard } from "./components/DropzoneCard";
import { ExportDialog } from "./components/ExportDialog";
import { TranscriptEditor } from "./components/TranscriptEditor";
import { WaveformPlayer } from "./components/WaveformPlayer";
import { transcribeAudio } from "./lib/api";
import { downloadCsv, downloadJson } from "./lib/export";

type Step = "upload" | "preview" | "correction";
type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "iit-annotation-theme";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  const theme =
    saved === "light" || saved === "dark"
      ? saved
      : window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  document.documentElement.classList.toggle("dark", theme === "dark");
  return theme;
}

export default function App() {
  const [step, setStep] = useState<Step>("upload");
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [duration, setDuration] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [rawText, setRawText] = useState("");
  const [finalText, setFinalText] = useState("");
  const [displayText, setDisplayText] = useState("");
  const [isRevealing, setIsRevealing] = useState(false);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!isRevealing) {
      setDisplayText(finalText);
      return;
    }
    if (!finalText) {
      setDisplayText("");
      setIsRevealing(false);
      return;
    }
    setDisplayText("");
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setDisplayText(finalText.slice(0, index));
      if (index >= finalText.length) {
        window.clearInterval(timer);
        setIsRevealing(false);
      }
    }, 12);
    return () => window.clearInterval(timer);
  }, [finalText, isRevealing]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const onFile = (newFile: File) => {
    setFile(newFile);
    setAudioUrl(URL.createObjectURL(newFile));
    setRawText("");
    setFinalText("");
    setDisplayText("");
    setIsRevealing(false);
    setStep("preview");
  };

  const loadSample = async () => {
    try {
      const res = await fetch("/sample.wav");
      const blob = await res.blob();
      const sampleFile = new File([blob], "sample.wav", { type: "audio/wav" });
      onFile(sampleFile);
    } catch {
      toast.error("Failed to load sample");
    }
  };

  const handleTranscribe = async () => {
    if (!file) return;
    setIsTranscribing(true);
    try {
      const response = await transcribeAudio(file);
      setDuration(response.duration || duration);
      setRawText(response.transcript_raw || "");
      setFinalText(response.transcript || "");
      setIsRevealing(true);
      setStep("correction");
      toast.success("Transcription ready");
    } catch (err: any) {
      toast.error(err?.message || "Failed to transcribe");
    } finally {
      setIsTranscribing(false);
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const baseName = file ? file.name.replace(/\.[^/.]+$/, "") : "annotation";

  const exportJson = () => {
    downloadJson(baseName, duration, finalText, rawText);
    toast.success("JSON downloaded");
  };

  const exportCsv = () => {
    downloadCsv(baseName, duration, finalText, rawText);
    toast.success("CSV downloaded");
  };

  return (
    <div className="min-h-screen px-4 pb-14 pt-8 sm:px-6 lg:px-10">
      <header className="mx-auto mb-8 flex max-w-6xl flex-col gap-4 lg:mb-10 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-faint text-xs uppercase tracking-[0.35em]">IIT Annotation</p>
          <h1 className="text-main font-display text-3xl leading-tight lg:text-4xl">
            Professional Audio Annotation Workspace
          </h1>
          <p className="text-subtle mt-2 max-w-xl text-sm leading-6">
            Upload, visualize, transcribe with your local Whisper LoRA model, then export JSON or
            CSV with the same filename.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass-card text-faint rounded-full px-4 py-2 text-xs">Single output mode</div>
          <button
            className="btn-neon btn-icon inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="flex flex-col gap-6">
          <AnimatePresence mode="wait">
            {step === "upload" && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-4"
              >
                <DropzoneCard onFile={onFile} />
                <button
                  className="btn-neon btn-secondary rounded-full px-5 py-2 text-sm"
                  onClick={loadSample}
                >
                  Use sample.wav
                </button>
              </motion.div>
            )}

            {step !== "upload" && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-4"
              >
                <WaveformPlayer url={audioUrl} onDuration={setDuration} />
                <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
                  <div className="text-subtle text-xs">Auto transcription for Tunisian Arabic + French mix</div>
                  <div className="flex items-center gap-3">
                    <button
                      className="btn-neon btn-primary rounded-full px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={isTranscribing}
                      onClick={handleTranscribe}
                    >
                      {isTranscribing ? "Transcribing..." : "Run transcription"}
                    </button>
                    <button
                      className="btn-neon btn-secondary rounded-full px-5 py-2 text-sm"
                      onClick={() => setStep("upload")}
                    >
                      Replace audio
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-6">
          {isTranscribing && (
            <motion.div
              className="glass-card rounded-3xl p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-faint mb-2 text-xs uppercase tracking-[0.3em]">Processing</div>
              <div className="h-2 w-full rounded-full bg-slate-300/40 dark:bg-slate-800/70">
                <motion.div
                  className="h-2 rounded-full"
                  style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}
                  animate={{ width: ["0%", "85%"] }}
                  transition={{ duration: 1.6, repeat: Infinity, repeatType: "mirror" }}
                />
              </div>
              <p className="text-subtle mt-3 text-sm">Whisper LoRA is decoding...</p>
            </motion.div>
          )}

          {step === "correction" && (
            <TranscriptEditor
              text={isRevealing ? displayText : finalText}
              rawText={rawText}
              onChange={setFinalText}
              disabled={isRevealing}
            />
          )}

          <div className="flex items-center justify-between">
            <div className="text-faint text-xs">{file ? `File: ${file.name}` : "No audio loaded"}</div>
            <ExportDialog onJson={exportJson} onCsv={exportCsv} disabled={!finalText} />
          </div>
        </div>
      </main>
    </div>
  );
}
