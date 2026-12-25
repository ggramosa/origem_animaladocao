import { Check } from "lucide-react";

/** Interruptor de fio, no mesmo vocabulário do resto da interface. */
export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 w-full px-3 py-2.5 border border-border hover:border-foreground/40 transition-colors text-left"
    >
      <span
        className={`w-4 h-4 shrink-0 border flex items-center justify-center transition-colors ${
          checked ? "bg-primary border-primary" : "border-foreground/35"
        }`}
      >
        {checked && <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />}
      </span>
      <span className="text-[13px]">{label}</span>
    </button>
  );
}
