import { formatMoney } from "@/lib/price";

const RECENT_MS = 24 * 60 * 60 * 1000;

/** A price that moved in the last 24 hours keeps its split-flap tiles. */
export const isRecentChange = (changedAt: Date | null | undefined, now: number) =>
  !!changedAt && now - changedAt.getTime() < RECENT_MS;

/**
 * Prices that changed in the last 24 hours are set in split-flap cells; the
 * cells flip once, only when the change is new since the user's last visit.
 * Everything else is plain type.
 */
export function FlapPrice({
  cents,
  currency,
  tiles,
  flip,
  size = "md",
}: {
  cents: number | null;
  currency: string | null;
  tiles: boolean;
  flip: boolean;
  size?: "md" | "lg";
}) {
  const text = formatMoney(cents, currency);
  const fs = size === "lg" ? "text-[44px] sm:text-[56px]" : "text-[22px]";
  if (!tiles || cents == null) {
    return <span className={`font-display font-semibold whitespace-nowrap ${fs}`}>{text}</span>;
  }
  let i = 0;
  return (
    <span className={`inline-flex items-center gap-[2px] font-display leading-none font-semibold ${fs}`} aria-label={text}>
      {Array.from(text).map((ch, idx) =>
        /\d/.test(ch) ? (
          <span key={idx} aria-hidden className={flip ? "flap flip" : "flap"} style={{ "--i": i++ } as React.CSSProperties}>
            <span>{ch}</span>
          </span>
        ) : (
          <span key={idx} aria-hidden className="px-[1px] text-ink">
            {ch}
          </span>
        ),
      )}
    </span>
  );
}
