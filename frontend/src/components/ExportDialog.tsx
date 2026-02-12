import { Download } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

type Props = {
  onJson: () => void;
  onCsv: () => void;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ExportDialog({ onJson, onCsv, disabled, open, onOpenChange }: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <Modal
      open={isOpen}
      onOpenChange={setOpen}
      title="Export transcript"
      description="Download the final annotation as JSON or CSV with the same name as the uploaded audio."
      trigger={
        <Button
          variant="primary"
          size="lg"
          className="rounded-full"
          disabled={disabled}
          leftIcon={<Download className="h-4 w-4" />}
        >
          Done
        </Button>
      }
    >
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          className="rounded-full"
          onClick={() => {
            onJson();
            setOpen(false);
          }}
        >
          Download JSON
        </Button>
        <Button
          variant="secondary"
          className="rounded-full"
          onClick={() => {
            onCsv();
            setOpen(false);
          }}
        >
          Download CSV
        </Button>
      </div>
    </Modal>
  );
}
