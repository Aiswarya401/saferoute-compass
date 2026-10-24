import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2, LogOut } from "lucide-react";
import { AppShell, useUser, riskClasses } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { contacts, trips, updateProfile, logout, type Contact, type Trip } from "@/lib/api";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile — SafeRoute" }, { name: "description", content: "Your profile, emergency contacts and trip history." },
    { property: "og:title", content: "Profile — SafeRoute" }, { property: "og:description", content: "Profile, contacts and trips." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ProfilePage,
});

function ProfilePage() {
  return <AppShell title="Profile"><ProfileBody /></AppShell>;
}

function ProfileBody() {
  const { user } = useUser();
  const nav = useNavigate();
  const [p, setP] = useState({ name: "", phone: "" });
  const [msg, setMsg] = useState("");
  const [list, setList] = useState<Contact[]>([]);
  const [c, setC] = useState({ name: "", phone: "", relation: "" });
  const [hist, setHist] = useState<Trip[]>([]);

  useEffect(() => { if (user) setP({ name: user.name, phone: user.phone ?? "" }); }, [user]);
  useEffect(() => { contacts.list().then(setList).catch(() => {}); trips.list().then(setHist).catch(() => {}); }, []);

  async function save(e: React.FormEvent) { e.preventDefault(); await updateProfile(p.name, p.phone); setMsg("Saved"); setTimeout(() => setMsg(""), 1500); }
  async function addContact(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\+?[0-9 ()-]{6,20}$/.test(c.phone)) { setMsg("Enter a valid phone number"); return; }
    const added = await contacts.add(c); setList((l) => [added, ...l]); setC({ name: "", phone: "", relation: "" }); setMsg("");
  }
  async function remove(id: number) { await contacts.remove(id); setList((l) => l.filter((x) => x.id !== id)); }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 className="font-bold">Your details</h2>
        <p className="text-sm text-muted-foreground">{user?.email}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5"><Label htmlFor="pn">Name</Label><Input id="pn" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} required /></div>
          <div className="space-y-1.5"><Label htmlFor="pp">Phone</Label><Input id="pp" type="tel" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
        </div>
        <div className="flex items-center gap-3"><Button type="submit">Save</Button>{msg && <span className="text-sm text-muted-foreground">{msg}</span>}</div>
      </form>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="font-bold">Emergency contacts</h2>
        <form onSubmit={addContact} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <Input placeholder="Name" required value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
          <Input placeholder="Phone" type="tel" required value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} />
          <Input placeholder="Relation" value={c.relation} onChange={(e) => setC({ ...c, relation: e.target.value })} />
          <Button type="submit">Add</Button>
        </form>
        <ul className="mt-3 divide-y">
          {list.map((x) => (
            <li key={x.id} className="flex items-center justify-between py-2.5">
              <span><span className="font-semibold">{x.name}</span> <span className="text-sm text-muted-foreground">{x.relation && `(${x.relation}) `}{x.phone}</span></span>
              <Button variant="ghost" size="icon" onClick={() => remove(x.id)} aria-label={`Remove ${x.name}`}><Trash2 className="h-4 w-4" /></Button>
            </li>
          ))}
          {list.length === 0 && <li className="py-3 text-sm text-muted-foreground">No contacts yet.</li>}
        </ul>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="font-bold">Trip history</h2>
        <ul className="mt-3 space-y-2">
          {hist.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5 text-sm">
              <span><span className="block font-semibold">{t.origin} → {t.destination}</span><span className="text-muted-foreground">{t.route_name} · {t.distance_km} km · {t.minutes} min · {new Date(t.created_at).toLocaleDateString()}</span></span>
              <span className={"shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold " + riskClasses(t.risk)}>{t.safety_score}</span>
            </li>
          ))}
          {hist.length === 0 && <li className="text-sm text-muted-foreground">No trips yet. Start a route from the Map.</li>}
        </ul>
      </section>

      <Button variant="outline" onClick={() => { logout(); nav({ to: "/" }); }}><LogOut className="h-4 w-4" /> Log out</Button>
    </div>
  );
}
