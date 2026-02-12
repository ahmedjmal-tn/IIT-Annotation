import { useEffect, useRef } from "react";
import { useWavesurfer } from "@wavesurfer/react";
import { Play, Pause, Volume2 } from "lucide-react";
import * as Slider from "@radix-ui/react-slider";
import { motion } from "framer-motion";

type Props = {
  url: string;
  onDuration?: (duration: number) => void;
};

export function WaveformPlayer({ url, onDuration }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { wavesurfer, isReady, isPlaying, currentTime } = useWavesurfer({
    container: containerRef,
    height: 90,
    waveColor: "#94a3b8",
    progressColor: "#2563eb",
    cursorColor: "#2563eb",
    url,
    barWidth: 2,
    barGap: 2,
  });

  const duration = wavesurfer?.getDuration() ?? 0;

  useEffect(() => {
    if (duration && onDuration) onDuration(duration);
  }, [duration, onDuration]);

  const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  const togglePlay = () => {
    if (!wavesurfer) return;
    wavesurfer.playPause();
  };

  const setVolume = (value: number[]) => {
    if (!wavesurfer) return;
    wavesurfer.setVolume(value[0]);
  };

  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-3">
        <button
          className="btn-neon btn-icon flex h-11 w-11 items-center justify-center rounded-full"
          onClick={togglePlay}
          style={{ ["--x" as any]: "50%", ["--y" as any]: "50%" }}
          disabled={!isReady}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <div className="flex-1">
          <div ref={containerRef} className="h-24 w-full" />
          <div className="mt-2 h-1 w-full rounded-full bg-slate-300/50 dark:bg-slate-700/70">
            <motion.div
              className="h-1 rounded-full"
              style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
            />
          </div>
        </div>
        <div className="text-subtle flex w-28 items-center gap-2">
          <Volume2 size={16} />
          <Slider.Root
            className="relative flex h-4 w-full items-center"
            defaultValue={[0.8]}
            max={1}
            step={0.01}
            onValueChange={setVolume}
          >
            <Slider.Track className="relative h-1 w-full rounded-full bg-slate-300/50 dark:bg-slate-700/70">
              <Slider.Range
                className="absolute h-full rounded-full"
                style={{ background: "linear-gradient(120deg, var(--accent), var(--accent-2))" }}
              />
            </Slider.Track>
            <Slider.Thumb className="block h-3 w-3 rounded-full border border-slate-300 bg-white shadow-md dark:border-slate-600 dark:bg-slate-900" />
          </Slider.Root>
        </div>
      </div>
    </div>
  );
}
