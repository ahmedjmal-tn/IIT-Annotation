import { memo, useCallback, useEffect, useMemo, useRef } from "react";
import { useWavesurfer } from "@wavesurfer/react";
import { Pause, Play, Volume2 } from "lucide-react";
import * as Slider from "@radix-ui/react-slider";
import { motion } from "framer-motion";
import { Button } from "./ui/Button";
import { Panel } from "./ui/Panel";
import { cn } from "../lib/utils";

type Props = {
  url: string;
  onDuration?: (duration: number) => void;
  onTimeUpdate?: (current: number, duration: number) => void;
};

function formatTime(value: number): string {
  if (!Number.isFinite(value)) return "00:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function WaveformPlayerInner({ url, onDuration, onTimeUpdate }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const { wavesurfer, isReady, isPlaying, currentTime } = useWavesurfer({
    container: containerRef,
    height: 74,
    waveColor: "#7186b3",
    progressColor: "#1f7cff",
    cursorColor: "#1f7cff",
    url,
    barWidth: 2,
    barGap: 1.8,
  });

  const duration = useMemo(() => wavesurfer?.getDuration() ?? 0, [wavesurfer, currentTime]);
  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;
  const markers = useMemo(() => [0, 0.5, 1], []);

  useEffect(() => {
    if (duration && onDuration) onDuration(duration);
  }, [duration, onDuration]);

  useEffect(() => {
    if (!onTimeUpdate) return;
    onTimeUpdate(currentTime, duration);
  }, [currentTime, duration, onTimeUpdate]);

  const togglePlay = useCallback(() => {
    if (!wavesurfer) return;
    wavesurfer.playPause();
  }, [wavesurfer]);

  const setVolume = useCallback(
    (value: number[]) => {
      if (!wavesurfer) return;
      wavesurfer.setVolume(value[0]);
    },
    [wavesurfer]
  );

  const seek = useCallback(
    (value: number[]) => {
      if (!wavesurfer || !duration) return;
      wavesurfer.seekTo(value[0] / 100);
    },
    [duration, wavesurfer]
  );

  const setPlaybackRate = useCallback(
    (rate: number) => {
      if (!wavesurfer) return;
      wavesurfer.setPlaybackRate(rate);
    },
    [wavesurfer]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      event.preventDefault();
      togglePlay();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay]);

  useEffect(() => {
    if (!wavesurfer) return;
    wavesurfer.setVolume(0.9);
  }, [wavesurfer]);

  return (
    <Panel
      tone="glass"
      className="rounded-3xl p-4 md:p-5"
      role="region"
      aria-label="Audio player"
      ref={wrapperRef}
      tabIndex={0}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-600 dark:text-slate-300">Audio Preview</p>
          <h3 className="font-display text-base text-slate-900 dark:text-slate-100">Interactive waveform player</h3>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/90 p-1 dark:border-slate-600 dark:bg-slate-800/90">
          {[0.75, 1, 1.25, 1.5].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setPlaybackRate(rate)}
              className={cn(
                "ring-focus rounded-full px-2.5 py-1 text-xs font-medium transition",
                rate === 1
                  ? "bg-slate-100 text-slate-900 shadow-soft dark:bg-slate-700 dark:text-slate-100"
                  : "text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
              )}
              aria-label={`Set playback speed to ${rate}x`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div ref={containerRef} className="h-20 w-full" />

        <div className="relative mt-1">
          <Slider.Root
            className="relative flex h-5 w-full touch-none items-center"
            max={100}
            step={0.1}
            value={[progress * 100]}
            onValueChange={seek}
            aria-label="Audio progress"
          >
            <Slider.Track className="relative h-2 w-full rounded-full bg-surface-soft/90">
              <Slider.Range className="absolute h-full rounded-full bg-brand" />
            </Slider.Track>
            <Slider.Thumb className="ring-focus block h-4 w-4 rounded-full border border-border-soft/70 bg-surface shadow-soft" />
          </Slider.Root>

          <motion.div
            className="pointer-events-none absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-brand"
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            style={{ opacity: 0.2 }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          {markers.map((marker) => (
            <span key={marker}>{formatTime(duration * marker)}</span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <Button
              variant="primary"
              size="icon"
              onClick={togglePlay}
              disabled={!isReady}
              aria-label={isPlaying ? "Pause audio" : "Play audio"}
              className="border-slate-400"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <span className="text-sm text-slate-700 dark:text-slate-200">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
          <div className="flex w-full max-w-[220px] items-center gap-2 text-slate-700 dark:text-slate-200">
            <Volume2 className="h-4 w-4" />
            <Slider.Root
              className="relative flex h-4 w-full items-center"
              defaultValue={[0.9]}
              max={1}
              step={0.01}
              onValueChange={setVolume}
              aria-label="Volume"
            >
              <Slider.Track className="relative h-1.5 w-full rounded-full bg-surface-soft/90">
                <Slider.Range className="absolute h-full rounded-full bg-brand" />
              </Slider.Track>
              <Slider.Thumb className="ring-focus block h-3.5 w-3.5 rounded-full border border-border-soft/70 bg-surface shadow-soft" />
            </Slider.Root>
          </div>
        </div>
      </div>
    </Panel>
  );
}

export const WaveformPlayer = memo(WaveformPlayerInner);
