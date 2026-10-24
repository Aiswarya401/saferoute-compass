import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Map, Building2, Phone, Siren, User as UserIcon, ShieldCheck, FlaskConical } from "lucide-react";
import { getUser, onAuthChange, DEMO_MODE, type User } from "@/lib/api";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setUser(getUser()); setReady(true);
    const off = onAuthChange(() => setUser(getUser()));
    return () => { off(); };
  }, []);
  return { user, ready };
}

const NAV = [
  { to: "/navigate", label: "Map", icon: Map },
  { to: "/places", label: "Places", icon: Building2 },
  { to: "/sos", label: "SOS", icon: Siren, sos: true },
  { to: "/call", label: "Call", icon: Phone },
  { to: "/profile", label: "Profile", icon: UserIcon },
] as const;

export function SimBadge({ children = "Simulated data" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
      <FlaskConical className="h-3 w-3" /> {children}
    </span>
  );
}

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const { user, ready } = useUser();
  const navigate = useNavigate();
  useEffect(() => { if (ready && !user) navigate({ to: "/login" }); }, [ready, user, navigate]);
  if (!ready || !user) return null;

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-hero p-5 text-primary-foreground md:flex">
        <Link to="/" className="mb-8 flex items-center gap-2 font-display text-xl font-bold">
          <ShieldCheck className="h-6 w-6 text-accent" /> SafeRoute
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium opacity-85 hover:bg-primary-foreground/10"
              activeProps={{ className: "bg-primary-foreground/15 opacity-100" }}>
              <n.icon className={"h-5 w-5 " + ("sos" in n ? "text-accent" : "")} /> {n.label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto text-xs opacity-70">Signed in as {user.name}</p>
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur md:px-8">
        <h1 className="text-lg font-bold md:text-xl">{title}</h1>
        {DEMO_MODE ? <SimBadge>Demo mode · local data</SimBadge> : <SimBadge>Simulated maps</SimBadge>}
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5 md:px-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card md:hidden">
        {NAV.map((n) => (
          <Link key={n.to} to={n.to} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground"
            activeProps={{ className: "text-primary" }}>
            {"sos" in n ? (
              <span className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-soft">
                <n.icon className="h-6 w-6" />
              </span>
            ) : <n.icon className="h-5 w-5" />}
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function riskClasses(risk: string) {
  if (risk.startsWith("Low")) return "bg-safe text-primary-foreground";
  if (risk.startsWith("Moderate")) return "bg-warn text-accent-foreground";
  return "bg-danger text-destructive-foreground";
}
