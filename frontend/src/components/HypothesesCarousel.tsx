import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { Hypothesis } from "../lib/api";

type Props = {
  items: Hypothesis[];
  selectedIndex: number;
  onSelect: (index: number) => void;
};

export function HypothesesCarousel({ items, selectedIndex, onSelect }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: "start" });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg">Top hypotheses</h3>
          <p className="text-xs text-white/60">Beam search top 3</p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn-neon rounded-full border border-white/10 bg-white/5 p-2 text-white/70 hover:text-white"
            onClick={scrollPrev}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="btn-neon rounded-full border border-white/10 bg-white/5 p-2 text-white/70 hover:text-white"
            onClick={scrollNext}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4">
          {items.map((item, index) => (
            <motion.button
              key={`${item.text_marked}-${index}`}
              className={`min-w-[260px] rounded-2xl border px-4 py-3 text-left text-sm transition ${
                index === selectedIndex
                  ? "border-neon-blue bg-white/10 shadow-glow-sm"
                  : "border-white/10 bg-white/5 hover:border-white/30"
              }`}
              onClick={() => onSelect(index)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
            >
              <div className="mb-2 text-xs text-white/50">Score {item.final_score.toFixed(3)}</div>
              <div className="max-h-20 overflow-hidden text-white/80">
                {item.text_marked || "No text"}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
