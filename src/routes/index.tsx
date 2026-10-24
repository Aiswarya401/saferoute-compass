import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Route as RouteIcon, Siren, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SafeRoute — Choose the safer way, before you go" },
      { name: "description", content: "Compare routes by safety score, find nearby help, and keep emergency contacts one tap away." },
      { property: "og:title", content: "SafeRoute — Choose the safer way, before you go" },
      { property: "og:description", content: "Proactive travel safety and navigation prototype." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const feats = [
    { icon: RouteIcon, t: "Compare routes", d: "Distance, time and an explainable safety score." },
    { icon: Building2, t: "Places nearby", d: "Hotels, cafés, police, hospitals, pharmacies." },
    { icon: Siren, t: "SOS & Call", d: "Your emergency contacts, always one tap away." },
  ];
  return (
    <div className="min-h-screen bg-hero text-primary-foreground">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-8">
        <div className="flex items-center gap-2 font-display text-xl font-bold">
          <ShieldCheck className="h-7 w-7 text-accent" /> SafeRoute
        </div>
        <div className="flex flex-1 flex-col justify-center py-16">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">
            Choose the safer way, <span className="text-accent">before you go.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg opacity-85">
            SafeRoute weighs lighting, crowds, isolation and nearby help to show you which route feels safest — not just fastest.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/register">Get started</Link></Button>
            <Button asChild size="lg" variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"><Link to="/login">I have an account</Link></Button>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {feats.map((f) => (
              <div key={f.t} className="rounded-2xl bg-primary-foreground/10 p-5 backdrop-blur">
                <f.icon className="h-6 w-6 text-accent" />
                <h3 className="mt-3 font-bold">{f.t}</h3>
                <p className="mt-1 text-sm opacity-80">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs opacity-70">Prototype: route, map and safety data are simulated. Not a substitute for official emergency services.</p>
      </div>
    </div>
  );
}
