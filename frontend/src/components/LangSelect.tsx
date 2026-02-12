import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function LangSelect({ value, onChange }: Props) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        className="ring-focus flex items-center justify-between gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 shadow-soft dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        aria-label="Select language"
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={16} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="rounded-2xl border border-slate-300 bg-white p-2 text-sm text-slate-800 shadow-panel dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
          <Select.Viewport>
            {[
              { value: "auto", label: "Auto detect" },
              { value: "ar", label: "Arabic" },
              { value: "fr", label: "French" },
            ].map((item) => (
              <Select.Item
                key={item.value}
                value={item.value}
                className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 outline-none hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <Select.ItemText>{item.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={14} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
