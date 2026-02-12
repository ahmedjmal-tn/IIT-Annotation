import { memo } from "react";
import { CheckCircle2, Eye, FileAudio2, FilePenLine } from "lucide-react";
import { cn } from "../lib/utils";

type Step = "upload" | "preview" | "correction";

type WorkflowStepperProps = {
  step: Step;
  isProcessing?: boolean;
};

const orderedSteps: Array<{ id: Step; title: string; subtitle: string; icon: typeof FileAudio2 }> = [
  { id: "upload", title: "Upload", subtitle: "Audio input", icon: FileAudio2 },
  { id: "preview", title: "Preview", subtitle: "Playback + ASR", icon: Eye },
  { id: "correction", title: "Correction", subtitle: "Review + export", icon: FilePenLine },
];

function getStatus(current: Step, item: Step) {
  const currentIndex = orderedSteps.findIndex((step) => step.id === current);
  const itemIndex = orderedSteps.findIndex((step) => step.id === item);
  if (itemIndex < currentIndex) return "done";
  if (itemIndex === currentIndex) return "current";
  return "upcoming";
}

function WorkflowStepperInner({ step, isProcessing = false }: WorkflowStepperProps) {
  return (
    <div className="glass-card rounded-3xl p-4 md:p-5" aria-label="Workflow progress">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-sm uppercase tracking-[0.24em] text-faint">Workflow</h2>
        <span className="text-xs text-subtle">{isProcessing ? "Transcribing..." : "Ready"}</span>
      </div>
      <ol className="grid grid-cols-1 gap-2 md:grid-cols-3">
        {orderedSteps.map((item, index) => {
          const status = getStatus(step, item.id);
          const Icon = item.icon;
          return (
            <li
              key={item.id}
              className={cn(
                "relative flex items-center gap-3 rounded-2xl border px-3 py-3",
                status === "current" && "border-primary/45 bg-primary/10",
                status === "done" && "border-success/35 bg-success/10",
                status === "upcoming" && "border-border-soft/50 bg-surface-soft/65"
              )}
            >
              {index < orderedSteps.length - 1 ? (
                <div className="absolute right-[-10px] top-1/2 hidden h-px w-5 -translate-y-1/2 bg-border-soft/55 md:block" />
              ) : null}
              <span
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs",
                  status === "current" && "border-primary/60 text-primary",
                  status === "done" && "border-success/60 text-success",
                  status === "upcoming" && "border-border-soft/60 text-subtle"
                )}
              >
                {status === "done" ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </span>
              <div className="min-w-0">
                <p className="font-medium text-main">{item.title}</p>
                <p className="truncate text-xs text-subtle">{item.subtitle}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export const WorkflowStepper = memo(WorkflowStepperInner);
