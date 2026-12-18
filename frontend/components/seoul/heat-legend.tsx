export default function HeatLegend({
  stops,
  low,
  high,
}: {
  stops: string[];
  low: string;
  high: string;
}) {
  return (
    <div className="text-muted-foreground flex items-center gap-2 text-xs">
      <span>{low}</span>
      <span
        className="h-3 w-32 rounded-sm"
        style={{ backgroundImage: `linear-gradient(to right, ${stops.join(", ")})` }}
        aria-hidden="true"
      />
      <span>{high}</span>
    </div>
  );
}
