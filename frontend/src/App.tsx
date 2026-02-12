import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, AudioWaveform, FileAudio2, Moon, Save, Sparkles, Sun, WandSparkles } from "lucide-react";
import { toast } from "sonner";
import { DropzoneCard } from "./components/DropzoneCard";
import { ExportDialog } from "./components/ExportDialog";
import { GuideDialog } from "./components/GuideDialog";
import { WorkflowStepper } from "./components/WorkflowStepper";
import { Badge, Button, Panel } from "./components/ui";
import { saveDraft, transcribeAudio } from "./lib/api";
import { downloadCsv, downloadJson } from "./lib/export";

type Step = "upload" | "preview" | "correction";
type ThemeMode = "light" | "dark";

const WaveformPlayer = lazy(async () => {
  const module = await import("./components/WaveformPlayer");
  return { default: module.WaveformPlayer };
});

const TranscriptEditor = lazy(async () => {
  const module = await import("./components/TranscriptEditor");
  return { default: module.TranscriptEditor };
});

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

const panelTransition = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -10, scale: 0.99 },
};

function LoadingCard({ label }: { label: string }) {
  return (
    <Panel tone="soft" className="rounded-3xl">
      <div className="space-y-3">
        <div className="h-3 w-1/4 rounded-full bg-border-soft/40" />
        <div className="h-2.5 w-full rounded-full loader-rail" />
        <p className="text-sm text-subtle">{label}</p>
      </div>
    </Panel>
  );
}

export default function App() {
  const [step, setStep] = useState<Step>("upload");
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [rawText, setRawText] = useState("");
  const [finalText, setFinalText] = useState("");
  const [displayText, setDisplayText] = useState("");
  const [isRevealing, setIsRevealing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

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
    }, 8);

    return () => window.clearInterval(timer);
  }, [finalText, isRevealing]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const resetWorkspaceToUpload = useCallback(() => {
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setStep("upload");
    setFile(null);
    setDuration(0);
    setCurrentTime(0);
    setRawText("");
    setFinalText("");
    setDisplayText("");
    setIsRevealing(false);
    setIsTranscribing(false);
    setErrorMessage(null);
    setExportOpen(false);
  }, []);

  const onFile = useCallback((newFile: File) => {
    setFile(newFile);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(newFile);
    });
    setRawText("");
    setFinalText("");
    setDisplayText("");
    setIsRevealing(false);
    setErrorMessage(null);
    setStep("preview");
  }, []);

  const loadSample = useCallback(async () => {
    try {
      const response = await fetch("/sample.wav");
      if (!response.ok) throw new Error("Sample file unavailable");
      const blob = await response.blob();
      const sampleFile = new File([blob], "sample.wav", { type: "audio/wav" });
      onFile(sampleFile);
      toast.success("Sample audio loaded");
    } catch {
      toast.error("Failed to load sample.wav");
    }
  }, [onFile]);

  const handleTranscribe = useCallback(async () => {
    if (!file) return;
    setErrorMessage(null);
    setIsTranscribing(true);
    setStep("preview");
    try {
      const response = await transcribeAudio(file);
      setDuration(response.duration || duration);
      setRawText(response.transcript_raw || "");
      setFinalText(response.transcript || "");
      setIsRevealing(true);
      setStep("correction");
      toast.success("Transcription complete");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Transcription failed";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsTranscribing(false);
    }
  }, [duration, file]);

  const handleSaveDraft = useCallback(async () => {
    if (!file) {
      toast.error("Upload an audio file first");
      return;
    }
    setIsSavingDraft(true);
    setErrorMessage(null);
    try {
      await saveDraft(file, finalText || rawText, rawText || finalText);
      toast.success("Draft saved to Cloudinary");
      resetWorkspaceToUpload();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Draft save failed";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSavingDraft(false);
    }
  }, [file, finalText, rawText, resetWorkspaceToUpload]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const openExportDialog = useCallback(() => {
    if (!finalText.trim()) {
      toast.error("Transcript is empty");
      return;
    }
    setExportOpen(true);
  }, [finalText]);

  const baseName = file ? file.name.replace(/\.[^/.]+$/, "") : "annotation";

  const exportJson = useCallback(() => {
    downloadJson(baseName, duration, finalText, rawText);
    toast.success("JSON downloaded");
  }, [baseName, duration, finalText, rawText]);

  const exportCsv = useCallback(() => {
    downloadCsv(baseName, duration, finalText, rawText);
    toast.success("CSV downloaded");
  }, [baseName, duration, finalText, rawText]);

  const playbackProgress = useMemo(() => {
    if (!duration) return 0;
    return Math.min(currentTime / duration, 1);
  }, [currentTime, duration]);

  const stepLabel = useMemo(() => {
    if (step === "upload") return "Step 1/3 - Upload";
    if (step === "preview") return isTranscribing ? "Step 2/3 - Processing" : "Step 2/3 - Preview";
    return "Step 3/3 - Correction";
  }, [isTranscribing, step]);

  return (
    <div className="app-shell">
      <header className="mb-4 flex flex-col gap-3 lg:mb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="mb-2 text-xs uppercase tracking-[0.34em] text-faint">IIT Annotation</p>
          <h1 className="font-display text-2xl leading-tight text-main md:text-4xl">
            Professional Audio Annotation Workspace
          </h1>
          <p className="mt-2 text-balance text-sm leading-6 text-subtle md:text-base">
            Upload, transcribe, correct and export Tunisian Arabic + French transcript annotations with a guided
            enterprise workflow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GuideDialog />
          <span className="inline-flex rounded-full border border-border-soft/45 bg-surface-soft/75 px-3 py-2 text-xs text-subtle">
            {stepLabel}
          </span>
          <Button
            variant="secondary"
            size="md"
            onClick={toggleTheme}
            leftIcon={theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </Button>
        </div>
      </header>

      <main className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="flex flex-col gap-5">
          <WorkflowStepper step={step} isProcessing={isTranscribing} />

          <AnimatePresence mode="wait">
            {step === "upload" ? (
              <motion.div
                key="upload-stage"
                variants={panelTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
                className="space-y-4"
              >
                <DropzoneCard onFile={onFile} />
                <Panel tone="soft" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl">
                  <div className="space-y-1">
                    <p className="font-medium text-main">Need a quick demo?</p>
                    <p className="text-sm text-subtle">Load the sample clip to test the complete flow immediately.</p>
                  </div>
                  <Button variant="secondary" onClick={loadSample} leftIcon={<AudioWaveform className="h-4 w-4" />}>
                    Use sample.wav
                  </Button>
                </Panel>
              </motion.div>
            ) : (
              <motion.div
                key="preview-stage"
                variants={panelTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
                className="space-y-3"
              >
                <Panel tone="solid" className="rounded-3xl p-4 md:p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg text-main">Primary actions</h2>
                      <p className="text-sm text-subtle">Run AI transcription, save draft, or replace current audio.</p>
                    </div>
                    <Badge>{file ? file.name : "No file"}</Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      variant="primary"
                      size="lg"
                      className="text-slate-900"
                      onClick={handleTranscribe}
                      loading={isTranscribing}
                      leftIcon={<WandSparkles className="h-4 w-4" />}
                    >
                      {isTranscribing ? "Transcribing..." : "Run transcription"}
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={handleSaveDraft}
                      loading={isSavingDraft}
                      leftIcon={<Save className="h-4 w-4" />}
                    >
                      Enregistrer en brouillon
                    </Button>
                    <Button variant="ghost" onClick={resetWorkspaceToUpload}>
                      Replace audio
                    </Button>
                  </div>
                </Panel>

                <Suspense fallback={<LoadingCard label="Loading waveform player..." />}>
                  <WaveformPlayer
                    url={audioUrl}
                    onDuration={setDuration}
                    onTimeUpdate={(current, detectedDuration) => {
                      setCurrentTime(current);
                      if (detectedDuration && !duration) setDuration(detectedDuration);
                    }}
                  />
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>

          {errorMessage ? (
            <Panel tone="soft" className="rounded-3xl border border-danger/35 bg-danger/8">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 text-danger" />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-main">Something went wrong</p>
                  <p className="text-sm text-subtle">{errorMessage}</p>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setErrorMessage(null)}>
                      Dismiss
                    </Button>
                    {file ? (
                      <Button variant="primary" size="sm" onClick={handleTranscribe}>
                        Retry transcription
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </Panel>
          ) : null}
        </section>

        <section className="flex flex-col gap-5">
          <AnimatePresence mode="wait">
            {isTranscribing ? (
              <motion.div
                key="processing"
                variants={panelTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
              >
                <Panel tone="glass" className="rounded-3xl">
                  <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-faint">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Processing
                  </div>
                  <h3 className="font-display text-xl text-main">Transcribing audio...</h3>
                  <p className="mt-2 text-sm text-subtle">
                    Whisper LoRA is decoding your file. Final text will appear in the editor automatically.
                  </p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-soft">
                    <motion.div
                      className="h-2 rounded-full loader-rail"
                      animate={{ width: ["12%", "96%"] }}
                      transition={{ repeat: Infinity, duration: 1.2, repeatType: "mirror" }}
                    />
                  </div>
                </Panel>
              </motion.div>
            ) : step === "correction" ? (
              <motion.div
                key="editor"
                variants={panelTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
                className="space-y-4"
              >
                <Suspense fallback={<LoadingCard label="Loading transcript editor..." />}>
                  <TranscriptEditor
                    text={isRevealing ? displayText : finalText}
                    rawText={rawText}
                    onChange={setFinalText}
                    disabled={isRevealing}
                    playbackProgress={playbackProgress}
                    onSaveDraft={handleSaveDraft}
                    onDone={openExportDialog}
                  />
                </Suspense>
                <Panel tone="soft" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl">
                  <div className="flex items-center gap-2 text-sm text-faint">
                    <FileAudio2 className="h-4 w-4" />
                    {file ? `Current file: ${file.name}` : "No audio loaded"}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={handleSaveDraft}
                      loading={isSavingDraft}
                      leftIcon={<Save className="h-4 w-4" />}
                    >
                      Enregistrer en brouillon
                    </Button>
                    <ExportDialog
                      onJson={exportJson}
                      onCsv={exportCsv}
                      disabled={!finalText.trim()}
                      open={exportOpen}
                      onOpenChange={setExportOpen}
                    />
                  </div>
                </Panel>
              </motion.div>
            ) : (
              <motion.div
                key="empty-correction"
                variants={panelTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
              >
                <Panel tone="soft" className="rounded-3xl">
                  <h3 className="font-display text-lg text-main">Editor waiting for transcription</h3>
                  <p className="mt-2 text-sm text-subtle">
                    Upload an audio file, preview it, then run transcription to unlock correction and export.
                  </p>
                </Panel>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
