import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { motion } from "framer-motion";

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

export function DropzoneCard({ onFile }: Props) {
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
  });

  return (
    <div
      {...getRootProps()}
      className="glass-card panel-hover w-full cursor-pointer rounded-3xl p-10 text-center"
    >
      <input {...getInputProps()} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.01 }}>
        <div className="icon-chip mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
          <UploadCloud size={26} />
        </div>
        <h3 className="text-main font-display text-xl">Drop your audio here</h3>
        <p className="text-subtle mt-2 text-sm">
          {isDragActive ? "Release to upload" : "mp3, wav, webm, ogg, m4a"}
        </p>
      </motion.div>
    </div>
  );
}
