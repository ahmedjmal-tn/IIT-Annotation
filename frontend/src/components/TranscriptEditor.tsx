import { motion } from "framer-motion";

type Props = {
  text: string;
  rawText: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function TranscriptEditor({ text, rawText, onChange, disabled }: Props) {
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-main font-display text-lg">Final transcript</h3>
          <p className="text-subtle text-xs">Edit freely and export</p>
        </div>
        <div className="text-faint text-xs">Raw length: {rawText.length}</div>
      </div>
      <motion.textarea
        className="input-surface h-44 w-full rounded-2xl p-4 text-sm outline-none disabled:opacity-60"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      />
    </div>
  );
}
