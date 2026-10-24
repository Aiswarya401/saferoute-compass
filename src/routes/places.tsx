import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Clock } from "lucide-react";
import { AppShell, SimBadge } from "@/components/AppShell";
import { SimMap } from "@/components/SimMap";
import { PLACES, PLACE_TYPES, type PlaceType } from "@/lib/sim-data";

export const Route = createFileRoute("/places")({
  head: () => ({ meta: [
    { title: "Nearby places — SafeRoute" }, { name: "description", content: "Hotels, cafés, police, hospitals and pharmacies nearby." },
    { property: "og:title", content: "Nearby places — SafeRoute" }, { property: "og:description", content: "Find safe places nearby." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: PlacesPage,
});

function PlacesPage() {
  const [type, setType] = useState<PlaceType | "all">("all");
  const list = PLACES.filter((p) => type === "all" || p.type === type).sort((a, b) => a.distanceKm - b.distanceKm);
  return (
    <AppShell title="Places">
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {[{ key: "all", label: "All" } as const, ...PLACE_TYPES].map((t) => (
          <button key={t.key} onClick={() => setType(t.key)}
            className={"shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium " + (type === t.key ? "border-primary bg-primary text-primary-foreground" : "bg-card")}>
            {t.label}
          </button>
        ))}
      </div>
      <SimMap places={list} height={220} />
      <div className="mt-3 flex justify-end"><SimBadge>Sample places — not real listings</SimBadge></div>
      <ul className="mt-3 space-y-2">
        {list.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3.5">
            <div>
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-muted-foreground">
                {PLACE_TYPES.find((t) => t.key === p.type)?.label} · {p.distanceKm} km
                {p.open24h && <span className="ml-2 inline-flex items-center gap-1 text-safe"><Clock className="h-3 w-3" />24h</span>}
              </p>
            </div>
            <a href={`tel:${p.phone}`} className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary" aria-label={`Call ${p.name}`}><Phone className="h-4 w-4" /></a>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
