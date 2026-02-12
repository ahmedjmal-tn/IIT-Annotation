import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/Button";
import { Panel } from "./ui/Panel";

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
    <Panel tone="glass" className="rounded-3xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg text-main">Top hypotheses</h3>
          <p className="text-xs text-subtle">Beam search top 3</p>
        </div>
        <div className="flex gap-2">
          <Button size="icon" variant="secondary" onClick={scrollPrev} aria-label="Previous hypothesis">
            <ChevronLeft size={16} />
          </Button>
          <Button size="icon" variant="secondary" onClick={scrollNext} aria-label="Next hypothesis">
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4">
          {items.map((item, index) => (
            <motion.button
              key={`${item.text_marked}-${index}`}
              className={`min-w-[260px] rounded-2xl border px-4 py-3 text-left text-sm transition ${
                index === selectedIndex
                  ? "border-primary/45 bg-primary/10 shadow-soft"
                  : "border-border-soft/50 bg-surface-soft/60 hover:border-border-soft/80"
              }`}
              onClick={() => onSelect(index)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
            >
              <div className="mb-2 text-xs text-faint">Score {item.final_score.toFixed(3)}</div>
              <div className="max-h-20 overflow-hidden text-subtle">
                {item.text_marked || "No text"}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </Panel>
  );
}
