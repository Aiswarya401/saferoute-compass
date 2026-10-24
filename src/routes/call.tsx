import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { contacts, type Contact } from "@/lib/api";

export const Route = createFileRoute("/call")({
  head: () => ({ meta: [
    { title: "Call contacts — SafeRoute" }, { name: "description", content: "Call your emergency contacts quickly." },
    { property: "og:title", content: "Call contacts — SafeRoute" }, { property: "og:description", content: "Call your emergency contacts quickly." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: CallPage,
});

function CallPage() {
  const [list, setList] = useState<Contact[]>([]);
  useEffect(() => { contacts.list().then(setList).catch(() => {}); }, []);
  return (
    <AppShell title="Call">
      <p className="mb-4 text-sm text-muted-foreground">Tapping a contact opens your device's phone dialer. SafeRoute does not place calls itself.</p>
      <a href="tel:112" className="mb-4 flex items-center justify-between rounded-2xl bg-destructive p-4 text-destructive-foreground shadow-soft">
        <span><span className="block text-lg font-bold">Emergency services · 112</span><span className="text-sm opacity-85">Real number — use only in a real emergency</span></span>
        <Phone className="h-6 w-6" />
      </a>
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-6 text-center">
          <p className="font-semibold">No emergency contacts yet</p>
          <Button asChild className="mt-3"><Link to="/profile">Add contacts</Link></Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {list.map((c) => (
            <li key={c.id}>
              <a href={`tel:${c.phone}`} className="flex items-center justify-between rounded-xl border bg-card p-4 hover:border-primary/40">
                <span><span className="block font-semibold">{c.name}</span><span className="text-sm text-muted-foreground">{c.relation ? c.relation + " · " : ""}{c.phone}</span></span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-safe text-primary-foreground"><Phone className="h-5 w-5" /></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
