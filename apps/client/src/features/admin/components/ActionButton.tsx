import { SHORTCUTS, type IdeaAction } from "./idea-actions";

const TONES: Record<IdeaAction["tone"], { button: string; kbd: string }> = {
  primary: {
    button: "bg-blue-strong text-white hover:bg-blue",
    kbd: "border-white/30 text-white/80",
  },
  success: {
    button: "bg-green-700 text-white hover:bg-green-800",
    kbd: "border-white/30 text-white/80",
  },
  danger: {
    button: "border border-red-200 text-red-700 hover:bg-red-50",
    kbd: "border-red-200 text-red-600",
  },
  default: {
    button: "border border-line hover:border-ink/30",
    kbd: "border-line text-muted",
  },
};

export function ActionButton({
  action,
  busy,
  onClick,
}: {
  action: IdeaAction;
  busy: boolean;
  onClick: () => void;
}) {
  const tone = TONES[action.tone];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60 ${tone.button}`}
    >
      {action.label}
      <kbd
        aria-hidden
        className={`hidden rounded border px-1.5 text-[11px] font-medium leading-4 lg:inline-block ${tone.kbd}`}
      >
        {SHORTCUTS[action.key]}
      </kbd>
    </button>
  );
}
