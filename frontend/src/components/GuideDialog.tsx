import { motion } from "framer-motion";
import { BookOpenCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";

const steps = [
  "Ecoutez les vocaux et lisez les transcriptions proposees.",
  "Corrigez les erreurs manuellement si besoin, sinon validez.",
  "Si l'audio est incomplet ou inaudible, cliquez sur 'Enregistrer en brouillon'.",
  "Utilisez l'ecriture en arabe ou en francais, mais ne melangez pas au sein d'un mot.",
  "Les mots francais restent en francais. Les chiffres doivent etre ecrits en 1,2,3...",
];

export function GuideDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title="Guide Annotation"
      description="Regles de correction et validation pour IIT Annotation"
      size="lg"
      contentClassName="max-h-[86vh] overflow-hidden border border-slate-300 bg-white shadow-2xl"
      trigger={
        <Button
          variant="secondary"
          size="md"
          className="rounded-full border-primary/45 bg-white font-semibold text-primary shadow-soft hover:border-primary/70 hover:bg-surface-soft"
          leftIcon={<BookOpenCheck size={16} />}
        >
          Learn More
        </Button>
      }
    >
      <div className="mb-4 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-800">
        Suivez ces etapes pour garder une annotation claire, professionnelle et coherente.
      </div>
      <div className="max-h-[56vh] space-y-3 overflow-y-auto pr-1">
        {steps.map((line, index) => (
          <motion.div
            key={line}
            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-900 shadow-soft"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-100 px-2 text-xs font-semibold text-blue-700">
                {index + 1}
              </span>
              <span className="leading-6">{line}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </Modal>
  );
}
