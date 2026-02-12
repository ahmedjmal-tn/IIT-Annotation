import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function LangSelect({ value, onChange }: Props) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 shadow-glow-sm">
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={16} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="glass-card rounded-2xl p-2 text-sm text-white/90">
          <Select.Viewport>
            {[
              { value: "auto", label: "Auto detect" },
              { value: "ar", label: "Arabic" },
              { value: "fr", label: "French" },
            ].map((item) => (
              <Select.Item
                key={item.value}
                value={item.value}
                className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 outline-none hover:bg-white/10"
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
