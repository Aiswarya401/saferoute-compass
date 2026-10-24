import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Siren, MapPin, Phone, CheckCircle2, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { contacts, sos, type Contact, type SosEvent } from "@/lib/api";
import { SIM_LOCATION } from "@/lib/sim-data";

export const Route = createFileRoute("/sos")({
  head: () => ({ meta: [
    { title: "SOS — SafeRoute" }, { name: "description", content: "Simulated SOS emergency workflow." },
    { property: "og:title", content: "SOS — SafeRoute" }, { property: "og:description", content: "Simulated SOS emergency workflow." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SosPage,
});

type Stage = "idle" | "countdown" | "done";

function SosPage() {
  const [stage, setStage] = useState<Stage>("idle");
  const [count, setCount] = useState(5);
  const [event, setEvent] = useState<SosEvent | null>(null);
  const [list, setList] = useState<Contact[]>([]);
  const [history, setHistory] = useState<SosEvent[]>([]);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => { contacts.list().then(setList).catch(() => {}); sos.list().then(setHistory).catch(() => {}); }, []);
  useEffect(() => () => clearInterval(timer.current), []);

  function trigger() {
    setStage("countdown"); setCount(5);
    timer.current = setInterval(() => setCount((c) => {
      if (c <= 1) { clearInterval(timer.current); fire(); return 0; }
      return c - 1;
    }), 1000);
  }
  function cancel() { clearInterval(timer.current); setStage("idle"); }
  async function fire() {
    const e = await sos.create({ lat: SIM_LOCATION.lat, lng: SIM_LOCATION.lng, location_label: SIM_LOCATION.label });
    setEvent(e); setHistory((h) => [e, ...h]); setStage("done");
  }

  return (
    <AppShell title="SOS">
      <div className="mb-4 flex gap-2 rounded-xl border border-warn bg-warn/15 p-3 text-sm">
        <AlertTriangle className="h-5 w-5 shrink-0 text-accent-foreground" />
        <p><b>Simulation only.</b> No alert, SMS or call is sent automatically. In a real emergency call 112 directly.</p>
      </div>

      <div className="flex flex-col items-center rounded-2xl border bg-card p-8 text-center">
        {stage === "idle" && (<>
          <button onClick={trigger} className="sos-pulse flex h-40 w-40 flex-col items-center justify-center rounded-full bg-destructive font-display text-3xl font-extrabold text-destructive-foreground">
            <Siren className="mb-1 h-10 w-10" /> SOS
          </button>
          <p className="mt-5 text-sm text-muted-foreground">Press to start a simulated SOS. You'll have 5 seconds to cancel.</p>
        </>)}
        {stage === "countdown" && (<>
          <p className="font-display text-7xl font-extrabold text-destructive">{count}</p>
          <p className="mt-2 font-semibold">Starting simulated SOS…</p>
          <Button variant="outline" size="lg" className="mt-5" onClick={cancel}>Cancel</Button>
        </>)}
        {stage === "done" && event && (<div className="w-full text-left">
          <p className="flex items-center gap-2 text-lg font-bold"><CheckCircle2 className="h-6 w-6 text-safe" /> Simulated SOS recorded</p>
          <p className="mt-1 text-sm text-muted-foreground">Saved as record #{event.id} at {new Date(event.created_at).toLocaleTimeString()}. Nobody has been notified.</p>
          <div className="mt-4 rounded-xl bg-muted p-3 text-sm">
            <p className="flex items-center gap-1 font-semibold"><MapPin className="h-4 w-4 text-primary" /> {event.location_label}</p>
            <p className="text-muted-foreground">{event.lat.toFixed(4)}, {event.lng.toFixed(4)} (simulated coordinates)</p>
          </div>
          <p className="mt-4 text-sm font-semibold">Contact someone yourself:</p>
          <div className="mt-2 grid gap-2">
            <a href="tel:112" className="flex items-center justify-between rounded-lg bg-destructive px-4 py-3 font-semibold text-destructive-foreground">Call 112 <Phone className="h-4 w-4" /></a>
            {list.map((c) => (
              <a key={c.id} href={`tel:${c.phone}`} className="flex items-center justify-between rounded-lg border px-4 py-3 font-medium">{c.name} <Phone className="h-4 w-4" /></a>
            ))}
          </div>
          <Button variant="outline" className="mt-4 w-full" onClick={() => setStage("idle")}>Done</Button>
        </div>)}
      </div>

      {history.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 font-bold">SOS records</h2>
          <ul className="space-y-2 text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex justify-between rounded-lg border bg-card px-3 py-2"><span>{new Date(h.created_at).toLocaleString()}</span><span className="text-muted-foreground">{h.status}</span></li>
            ))}
          </ul>
        </section>
      )}
    </AppShell>
  );
}
