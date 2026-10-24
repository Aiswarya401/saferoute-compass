import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, register, DEMO_MODE } from "@/lib/api";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      if (mode === "register") {
        if (f.password.length < 6) throw new Error("Password must be at least 6 characters");
        await register(f.name.trim(), f.email.trim(), f.password, f.phone.trim());
      } else await login(f.email.trim(), f.password);
      nav({ to: "/navigate" });
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-card p-7 shadow-soft">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary"><ShieldCheck className="h-6 w-6" /> SafeRoute</Link>
        <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        {mode === "register" && (
          <>
            <div className="space-y-1.5"><Label htmlFor="name">Name</Label><Input id="name" required value={f.name} onChange={set("name")} /></div>
            <div className="space-y-1.5"><Label htmlFor="phone">Phone (optional)</Label><Input id="phone" type="tel" value={f.phone} onChange={set("phone")} /></div>
          </>
        )}
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={f.email} onChange={set("email")} /></div>
        <div className="space-y-1.5"><Label htmlFor="password">Password</Label><Input id="password" type="password" required value={f.password} onChange={set("password")} /></div>
        {err && <p className="text-sm font-medium text-destructive">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{mode === "login" ? "Log in" : "Register"}</Button>
        <p className="text-center text-sm text-muted-foreground">
          {mode === "login" ? <>New here? <Link to="/register" className="font-semibold text-primary">Register</Link></> : <>Have an account? <Link to="/login" className="font-semibold text-primary">Log in</Link></>}
        </p>
        {DEMO_MODE && <p className="text-center text-xs text-muted-foreground">Demo mode: accounts are stored only in this browser.</p>}
      </form>
    </div>
  );
}
