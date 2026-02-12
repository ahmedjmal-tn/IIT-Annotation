import { memo, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { FileAudio2, UploadCloud } from "lucide-react";
import { motion } from "framer-motion";
import { Panel } from "./ui/Panel";
import { Badge } from "./ui/Badge";

type Props = {
  onFile: (file: File) => void;
};

const accept = {
  "audio/mpeg": [".mp3"],
  "audio/wav": [".wav"],
  "audio/webm": [".webm"],
  "audio/ogg": [".ogg"],
  "audio/mp4": [".m4a"],
};

function DropzoneCardInner({ onFile }: Props) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles[0]) onFile(acceptedFiles[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: false,
    noKeyboard: false,
  });

  return (
    <Panel
      {...getRootProps()}
      tone="glass"
      interactive
      className="w-full cursor-pointer rounded-3xl border border-dashed border-border-soft/55 px-6 py-12 text-center md:px-12"
      role="button"
      aria-label="Upload audio file"
    >
      <input {...getInputProps()} />
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.01 }}
        className="space-y-3"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary shadow-soft">
          <UploadCloud size={26} />
        </div>
        <h3 className="font-display text-2xl text-main">Drop your audio to start</h3>
        <p className="mx-auto max-w-md text-sm leading-6 text-subtle">
          {isDragActive
            ? "Release the audio file to upload."
            : "Drag and drop or click to browse. Supported formats: mp3, wav, webm, ogg, m4a."}
        </p>
        <div className="flex justify-center gap-2 pt-1">
          <Badge>Step 1</Badge>
          <span className="inline-flex items-center gap-1 rounded-full border border-border-soft/45 bg-surface-soft/75 px-2.5 py-1 text-xs text-subtle">
            <FileAudio2 className="h-3.5 w-3.5" />
            Single audio upload
          </span>
        </div>
      </motion.div>
    </Panel>
  );
}

export const DropzoneCard = memo(DropzoneCardInner);
