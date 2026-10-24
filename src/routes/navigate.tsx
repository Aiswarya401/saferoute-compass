import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MapPin, Navigation, Clock, Ruler, Info, Check } from "lucide-react";
import { AppShell, SimBadge, riskClasses } from "@/components/AppShell";
import { SimMap } from "@/components/SimMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { simulateRoutes, safetyScore, riskCategory, explainFactor, FACTOR_LABELS, SIM_LOCATION, type FactorKey } from "@/lib/sim-data";
import { trips } from "@/lib/api";

export const Route = createFileRoute("/navigate")({
  head: () => ({ meta: [
    { title: "Navigate safely — SafeRoute" }, { name: "description", content: "Compare routes by safety score." },
    { property: "og:title", content: "Navigate safely — SafeRoute" }, { property: "og:description", content: "Compare routes by safety score." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: NavigatePage,
});

function NavigatePage() {
  const [origin, setOrigin] = useState(SIM_LOCATION.label);
  const [dest, setDest] = useState("");
  const [night, setNight] = useState(new Date().getHours() >= 19 || new Date().getHours() < 6);
  const [query, setQuery] = useState<{ o: string; d: string; n: boolean } | null>(null);
  const [selected, setSelected] = useState<string>();
  const [saved, setSaved] = useState(false);

  const routes = useMemo(() => {
    if (!query) return [];
    return simulateRoutes(query.o, query.d, query.n)
      .map((r) => ({ ...r, score: safetyScore(r.factors) }))
      .sort((a, b) => b.score - a.score);
  }, [query]);
  const scores = Object.fromEntries(routes.map((r) => [r.id, r.score]));
  const sel = routes.find((r) => r.id === selected);

  function search(e: React.FormEvent) {
    e.preventDefault();
    if (!dest.trim()) return;
    setQuery({ o: origin, d: dest, n: night }); setSelected(undefined); setSaved(false);
  }

  async function start() {
    if (!sel || !query) return;
    await trips.add({ origin: query.o, destination: query.d, route_name: sel.name, distance_km: sel.distanceKm, minutes: sel.minutes, safety_score: sel.score, risk: riskCategory(sel.score) });
    setSaved(true);
  }

  return (
    <AppShell title="Navigate">
      <form onSubmit={search} className="space-y-3 rounded-2xl border bg-card p-4 shadow-soft">
        <div className="relative">
          <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-primary" />
          <Input className="pl-9" value={origin} onChange={(e) => setOrigin(e.target.value)} aria-label="Current location" />
        </div>
        <div className="relative">
          <Navigation className="absolute left-3 top-2.5 h-4 w-4 text-accent-foreground" />
          <Input className="pl-9" placeholder="Where to? e.g. Railway Station" value={dest} onChange={(e) => setDest(e.target.value)} aria-label="Destination" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2"><Switch id="night" checked={night} onCheckedChange={setNight} /><Label htmlFor="night">Travelling after dark</Label></div>
          <Button type="submit">Find safer routes</Button>
        </div>
        <p className="text-xs text-muted-foreground">Current location is simulated — no GPS is used in this prototype.</p>
      </form>

      <div className="mt-4"><SimMap routes={routes} selected={selected} scores={scores} /></div>

      {routes.length > 0 && (
        <section className="mt-6 space-y-3">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Route comparison</h2><SimBadge /></div>
          {routes.map((r, i) => (
            <button key={r.id} onClick={() => { setSelected(r.id); setSaved(false); }}
              className={"w-full rounded-2xl border bg-card p-4 text-left transition " + (selected === r.id ? "ring-2 ring-primary" : "hover:border-primary/40")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{r.name} {i === 0 && <span className="ml-1 rounded bg-safe/15 px-1.5 py-0.5 text-xs font-semibold text-safe">Safest</span>}</p>
                  <p className="mt-1 flex gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Ruler className="h-3.5 w-3.5" />{r.distanceKm} km</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{r.minutes} min walk</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-extrabold">{r.score}<span className="text-sm font-medium text-muted-foreground">/100</span></p>
                  <span className={"rounded-full px-2 py-0.5 text-xs font-semibold " + riskClasses(riskCategory(r.score))}>{riskCategory(r.score)}</span>
                </div>
              </div>
            </button>
          ))}
        </section>
      )}

      {sel && (
        <section className="mt-6 rounded-2xl border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Info className="h-5 w-5 text-primary" /> Why {sel.name} scored {sel.score}</h2>
          <div className="mt-4 space-y-3">
            {(Object.keys(FACTOR_LABELS) as FactorKey[]).map((k) => {
              const v = sel.factors[k];
              return (
                <div key={k}>
                  <div className="flex justify-between text-sm"><span className="font-semibold">{FACTOR_LABELS[k]}</span><span>{v}/100</span></div>
                  <div className="mt-1 h-2 rounded-full bg-muted">
                    <div className={"h-2 rounded-full " + (v >= 70 ? "bg-safe" : v >= 45 ? "bg-warn" : "bg-danger")} style={{ width: `${v}%` }} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{explainFactor(k, v)}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Score = weighted average: lighting 25%, isolation 20%, pedestrians 20%, facilities 15%, road width 10%, travel time 10%. All inputs are simulated.</p>
          <Button className="mt-4 w-full" onClick={start} disabled={saved}>
            {saved ? <><Check className="h-4 w-4" /> Saved to trip history (simulated navigation)</> : "Start this route"}
          </Button>
        </section>
      )}
    </AppShell>
  );
}
