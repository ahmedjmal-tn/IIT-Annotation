import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Button } from "./Button";
import { Panel } from "./Panel";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  trigger: ReactNode;
  children: ReactNode;
  size?: "md" | "lg";
  contentClassName?: string;
};

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  children,
  size = "md",
  contentClassName,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="modal-overlay fixed inset-0 z-40 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                className="fixed inset-0 z-50 grid place-items-center overflow-y-auto px-4 py-8"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ type: "spring", stiffness: 190, damping: 20 }}
              >
                <Panel
                  tone="solid"
                  className={cn(
                    `w-full ${size === "lg" ? "max-w-2xl" : "max-w-md"} rounded-3xl border border-slate-300 bg-white p-6 text-slate-900 shadow-2xl md:p-7 dark:border-slate-300 dark:bg-white dark:text-slate-900`,
                    contentClassName
                  )}
                >
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div>
                      <Dialog.Title className="font-display text-xl text-slate-900">
                        {title}
                      </Dialog.Title>
                      {description ? (
                        <Dialog.Description className="mt-1 text-sm text-slate-700">
                          {description}
                        </Dialog.Description>
                      ) : null}
                    </div>
                    <Dialog.Close asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="border-slate-300 text-slate-700 hover:text-slate-900"
                        aria-label="Close modal"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </Dialog.Close>
                  </div>
                  {children}
                </Panel>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
