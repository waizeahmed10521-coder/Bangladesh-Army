interface ArmyEmblemProps {
  className?: string;
}

/**
 * Displays the official user-provided Bangladesh Army crest emblem
 * cleanly framed inside a circular crop with zero outer white wings.
 */
export function ArmyEmblem({ className = 'w-9 h-9' }: ArmyEmblemProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden bg-[#006A4E] ring-1 ring-[#E8B923]/60 shrink-0 ${className}`}
    >
      <img
        src="/assets/aistudio/image_14ae30ff.png"
        alt="Bangladesh Army Crest"
        className="w-full h-full object-cover object-center scale-[1.06]"
        draggable={false}
      />
    </span>
  );
}
