export function StatusBadge({ value }: { value: unknown }) {
  const str = typeof value === "boolean" ? (value ? "Published" : "Hidden") : String(value ?? "");

  let toneVar = "var(--muted)";
  if (str === "Confirmed" || str === "Converted" || str === "Published" || str === "Paid") {
    toneVar = "var(--green)";
  } else if (str === "Pending" || str === "Contacted" || str === "Advance Paid") {
    toneVar = "var(--amber)";
  } else if (str === "New" || str === "Completed") {
    toneVar = "var(--blue)";
  } else if (str === "Cancelled" || str === "Expired" || str === "Refunded") {
    toneVar = "var(--red)";
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap"
      style={{
        color: toneVar,
        backgroundColor: `color-mix(in srgb, ${toneVar} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${toneVar} 32%, transparent)`,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: toneVar }} />
      <span>{str}</span>
    </span>
  );
}
