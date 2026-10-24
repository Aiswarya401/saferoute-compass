import type { Place, SimRoute } from "@/lib/sim-data";

const routeColor = (score: number) => (score >= 70 ? "var(--safe)" : score >= 50 ? "var(--warn)" : "var(--danger)");

/** Purely illustrative SVG map — not real geography. */
export function SimMap({ routes = [], selected, scores = {}, places = [], height = 280 }: {
  routes?: SimRoute[]; selected?: string | undefined; scores?: Record<string, number>; places?: Place[]; height?: number;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border bg-map shadow-soft" style={{ height }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {[15, 35, 55, 75, 92].map((y) => <line key={"h" + y} x1="0" x2="100" y1={y} y2={y} stroke="var(--map-road)" strokeWidth="2.2" />)}
        {[12, 32, 52, 72, 88].map((x) => <line key={"v" + x} y1="0" y2="100" x1={x} x2={x} stroke="var(--map-road)" strokeWidth="1.6" />)}
        {routes.map((r) => (
          <polyline key={r.id} points={r.path.map((p) => p.join(",")).join(" ")} fill="none"
            stroke={routeColor(scores[r.id] ?? 60)} strokeLinecap="round" strokeLinejoin="round"
            strokeWidth={selected === r.id ? 2.4 : 1.2} opacity={selected && selected !== r.id ? 0.4 : 1} />
        ))}
      </svg>
      {places.map((p) => (
        <div key={p.id} title={p.name} className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary"
          style={{ left: `${p.x}%`, top: `${p.y}%` }} />
      ))}
      <div className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center" style={{ left: "10%", top: "85%" }}>
        <span className="absolute h-8 w-8 animate-ping rounded-full bg-primary/30" />
        <span className="h-4 w-4 rounded-full border-2 border-card bg-primary" />
      </div>
      {routes.length > 0 && <div className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-card bg-accent" style={{ left: "90%", top: "15%" }} />}
      <span className="absolute bottom-2 right-2 rounded bg-card/90 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
        Illustrative map · not real geography
      </span>
    </div>
  );
}
