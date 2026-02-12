import { AnimatePresence, motion } from "framer-motion";
import { Keyboard as KeyboardIcon, Sparkles } from "lucide-react";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import Keyboard from "simple-keyboard";
import "simple-keyboard/build/css/index.css";
import { Button } from "./ui/Button";
import { Panel } from "./ui/Panel";
import { Textarea } from "./ui/Textarea";
import { Badge } from "./ui/Badge";
import { cn } from "../lib/utils";

type Props = {
  text: string;
  rawText: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  playbackProgress?: number;
  onSaveDraft?: () => void;
  onDone?: () => void;
};

const ARABIC_LAYOUT = {
  default: [
    "\u0636 \u0635 \u062b \u0642 \u0641 \u063a \u0639 \u0647 \u062e \u062d \u062c \u062f",
    "\u0634 \u0633 \u064a \u0628 \u0644 \u0627 \u062a \u0646 \u0645 \u0643 \u0637",
    "{shift} \u0626 \u0621 \u0624 \u0631 \u0644\u0627 \u0649 \u0629 \u0648 \u0632 \u0638 {bksp}",
    "\u0630 x c v b n m \u061f . , /",
    "{space}",
  ],
  shift: [
    "\u064e \u064b \u064f \u064c \u0644\u0625 \u0625 \u2018 \u00f7 \u00d7 \u061b < >",
    "\u0650 \u064d ] [ \u0644\u0623 \u0623 \u0640 \u060c / : \"",
    "{shift} ~ \u0652 } { \u0644\u0622 \u0622 \u2019 , . \u061f ! {bksp}",
    "\u0651 \u0651 \u0651 \u0651 \u0651 \u0651 \u0651 \u0651 \u0651 \u0651",
    "{space}",
  ],
};

const ARABIC_DISPLAY: Record<string, string> = {
  "{bksp}": "Backspace",
  "{space}": "Space",
  "{shift}": "Shift",
  "{enter}": "Enter",
};

function getActiveWordIndex(textValue: string, progress: number) {
  if (!textValue.trim()) return -1;
  const words = textValue.trim().split(/\s+/);
  if (words.length === 0) return -1;
  const safeProgress = Math.min(Math.max(progress, 0), 1);
  return Math.min(words.length - 1, Math.floor(safeProgress * words.length));
}

function TranscriptEditorInner({
  text,
  rawText,
  onChange,
  disabled,
  playbackProgress = 0,
  onSaveDraft,
  onDone,
}: Props) {
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [layoutName, setLayoutName] = useState<"default" | "shift">("default");
  const keyboardClassRef = useRef(`iit-keyboard-${Math.random().toString(36).slice(2, 9)}`);
  const keyboardRef = useRef<Keyboard | null>(null);
  const activeWordIndex = useMemo(() => getActiveWordIndex(text, playbackProgress), [playbackProgress, text]);
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!onSaveDraft && !onDone) return;
      const isModifier = event.ctrlKey || event.metaKey;
      if (!isModifier) return;
      if (event.key.toLowerCase() === "s" && onSaveDraft) {
        event.preventDefault();
        onSaveDraft();
      }
      if (event.key === "Enter" && onDone) {
        event.preventDefault();
        onDone();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onDone, onSaveDraft]);

  useEffect(() => {
    if (!showKeyboard) {
      keyboardRef.current?.destroy();
      keyboardRef.current = null;
      return;
    }
    if (keyboardRef.current) return;

    keyboardRef.current = new Keyboard(`.${keyboardClassRef.current}`, {
      layout: ARABIC_LAYOUT,
      layoutName,
      display: ARABIC_DISPLAY,
      theme: "hg-theme-default iit-arabic-keyboard",
      onChange: (value) => onChange(value),
      onKeyPress: (button) => {
        if (button === "{shift}") {
          setLayoutName((current) => {
            const next = current === "default" ? "shift" : "default";
            keyboardRef.current?.setOptions({ layoutName: next });
            return next;
          });
        }
      },
    });

    keyboardRef.current.setInput(text);

    return () => {
      keyboardRef.current?.destroy();
      keyboardRef.current = null;
    };
  }, [onChange, showKeyboard]);

  useEffect(() => {
    if (!showKeyboard) return;
    keyboardRef.current?.setOptions({ layoutName });
  }, [layoutName, showKeyboard]);

  useEffect(() => {
    if (!showKeyboard) {
      setLayoutName("default");
      return;
    }
    keyboardRef.current?.setInput(text);
  }, [showKeyboard, text]);

  return (
    <Panel tone="glass" className="rounded-3xl p-5 md:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-main">Final transcript</h3>
          <p className="mt-1 text-sm text-subtle">Arabic + French editing with live keyboard and playback guidance.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Step 3</Badge>
          <Badge variant="warning">Ctrl+S Draft</Badge>
          <Badge variant="success">Ctrl+Enter Done</Badge>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-soft/40 bg-surface-soft/70 px-3 py-2 text-xs text-subtle">
        <span>Raw length: {rawText.length} chars</span>
        <span>Direction: Auto (RTL/LTR)</span>
      </div>

      <div className="relative">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <Textarea
            className="transcript-input min-h-[220px] pr-14 text-base leading-8 disabled:opacity-60"
            value={text}
            onChange={(e) => {
              const value = e.target.value;
              onChange(value);
              if (showKeyboard) keyboardRef.current?.setInput(value);
            }}
            disabled={disabled}
            dir="auto"
            lang="ar"
            aria-label="Final transcript editor"
            placeholder="Write or edit final transcript here..."
          />
        </motion.div>

        <Button
          type="button"
          variant={showKeyboard ? "primary" : "secondary"}
          size="icon"
          className="absolute right-3 top-3"
          onClick={() => setShowKeyboard((prev) => !prev)}
          title="Toggle Arabic keyboard"
          aria-pressed={showKeyboard}
          aria-label="Toggle Arabic keyboard"
          disabled={disabled}
        >
          <KeyboardIcon className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-4 rounded-2xl border border-border-soft/40 bg-surface-soft/60 px-3 py-3">
        <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-faint">
          <Sparkles className="h-3.5 w-3.5" />
          Playback word focus
        </div>
        <div className="flex flex-wrap gap-x-1 gap-y-1.5 text-sm leading-6 text-subtle">
          {words.length === 0 ? (
            <span className="text-faint">Highlighting activates when transcript text exists.</span>
          ) : (
            words.slice(0, 80).map((word, index) => (
              <span
                key={`${word}-${index}`}
                className={cn(
                  "rounded-md px-1.5 py-0.5 transition",
                  index === activeWordIndex ? "bg-primary/18 text-main ring-1 ring-primary/45" : ""
                )}
              >
                {word}
              </span>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {showKeyboard ? (
          <motion.div
            className="mt-4 overflow-hidden rounded-2xl border border-border-soft/50 bg-surface-soft/85 p-3"
            initial={{ opacity: 0, y: 12, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 170, damping: 22 }}
          >
            <div className={keyboardClassRef.current} aria-label="Arabic virtual keyboard" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Panel>
  );
}

export const TranscriptEditor = memo(TranscriptEditorInner);
