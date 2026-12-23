"use client";

import { useSavedPaperIds } from "@/lib/saved-papers";

type SaveButtonProps = {
  paperId: string;
  paperTitle: string;
  variant?: "compact" | "default";
};

export default function SaveButton({
  paperId,
  paperTitle,
  variant = "compact",
}: SaveButtonProps) {
  const { isSaved, toggleSaved, isHydrated } = useSavedPaperIds();
  const saved = isHydrated && isSaved(paperId);

  const baseClass =
    variant === "default"
      ? "inline-flex min-h-11 items-center justify-center rounded-control px-4 text-sm font-semibold whitespace-nowrap transition-colors"
      : "inline-flex min-h-11 w-full items-center justify-center rounded-control px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-9 sm:w-auto";

  const stateClass = saved
    ? "bg-highlight font-semibold text-highlight-ink hover:bg-highlight-hover"
    : "border border-rule-strong bg-surface text-ink hover:border-ink hover:bg-surface-subtle";

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${paperTitle} from saved papers`
          : `Save ${paperTitle} on this device`
      }
      onClick={() => toggleSaved(paperId)}
      className={`${baseClass} ${stateClass}`}
    >
      {saved ? "Saved on device" : "Save"}
    </button>
  );
}
