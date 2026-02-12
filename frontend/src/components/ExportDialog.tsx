import * as Dialog from "@radix-ui/react-dialog";
import { Download } from "lucide-react";

type Props = {
  onJson: () => void;
  onCsv: () => void;
  disabled?: boolean;
};

export function ExportDialog({ onJson, onCsv, disabled }: Props) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          className="btn-neon btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          disabled={disabled}
        >
          <Download size={16} />
          Done
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay fixed inset-0 backdrop-blur-sm" />
        <Dialog.Content className="glass-card fixed left-1/2 top-1/2 w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6">
          <Dialog.Title className="text-main font-display text-lg">Export transcript</Dialog.Title>
          <Dialog.Description className="text-subtle mt-2 text-sm">
            Download the final annotation as JSON or CSV with the same name as the audio file.
          </Dialog.Description>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              className="btn-neon btn-secondary rounded-full px-4 py-2 text-sm"
              onClick={onJson}
            >
              Download JSON
            </button>
            <button
              className="btn-neon btn-secondary rounded-full px-4 py-2 text-sm"
              onClick={onCsv}
            >
              Download CSV
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
