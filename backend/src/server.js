import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import { pool } from "./db.js";
import { sign, requireAuth } from "./auth.js";

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:8080" }));
app.use(express.json());

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: "Server error" }); });
const pub = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone });

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// ---- Auth ----
app.post("/api/auth/register", wrap(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: "Name, email and a 6+ character password are required" });
  const [exists] = await pool.query("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
  if (exists.length) return res.status(409).json({ error: "An account with this email already exists" });
  const hash = await bcrypt.hash(password, 10);
  const [r] = await pool.query("INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)", [name, email.toLowerCase(), phone || null, hash]);
  const user = { id: r.insertId, name, email: email.toLowerCase(), phone };
  res.status(201).json({ token: sign(user), user });
}));

app.post("/api/auth/login", wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [(email || "").toLowerCase()]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || "", u.password_hash))) return res.status(401).json({ error: "Incorrect email or password" });
  res.json({ token: sign(u), user: pub(u) });
}));

app.get("/api/users/me", requireAuth, wrap(async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.userId]);
  res.json(pub(rows[0]));
}));

app.put("/api/users/me", requireAuth, wrap(async (req, res) => {
  const { name, phone } = req.body || {};
  await pool.query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone || null, req.userId]);
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.userId]);
  res.json(pub(rows[0]));
}));

// ---- Emergency contacts ----
app.get("/api/contacts", requireAuth, wrap(async (req, res) => {
  const [rows] = await pool.query("SELECT id, name, phone, relation FROM emergency_contacts WHERE user_id = ? ORDER BY id DESC", [req.userId]);
  res.json(rows);
}));
app.post("/api/contacts", requireAuth, wrap(async (req, res) => {
  const { name, phone, relation } = req.body || {};
  if (!name || !/^\+?[0-9 ()-]{6,20}$/.test(phone || "")) return res.status(400).json({ error: "Valid name and phone required" });
  const [r] = await pool.query("INSERT INTO emergency_contacts (user_id, name, phone, relation) VALUES (?,?,?,?)", [req.userId, name, phone, relation || null]);
  res.status(201).json({ id: r.insertId, name, phone, relation });
}));
app.delete("/api/contacts/:id", requireAuth, wrap(async (req, res) => {
  await pool.query("DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?", [req.params.id, req.userId]);
  res.json({ ok: true });
}));

// ---- Trips ----
app.get("/api/trips", requireAuth, wrap(async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM trips WHERE user_id = ? ORDER BY created_at DESC LIMIT 100", [req.userId]);
  res.json(rows);
}));
app.post("/api/trips", requireAuth, wrap(async (req, res) => {
  const t = req.body || {};
  const [r] = await pool.query(
    "INSERT INTO trips (user_id, origin, destination, route_name, distance_km, minutes, safety_score, risk) VALUES (?,?,?,?,?,?,?,?)",
    [req.userId, t.origin, t.destination, t.route_name, t.distance_km, t.minutes, t.safety_score, t.risk]);
  const [rows] = await pool.query("SELECT * FROM trips WHERE id = ?", [r.insertId]);
  res.status(201).json(rows[0]);
}));

// ---- SOS (simulated: records only, sends nothing) ----
app.get("/api/sos", requireAuth, wrap(async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM sos_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 50", [req.userId]);
  res.json(rows.map((r) => ({ ...r, lat: Number(r.lat), lng: Number(r.lng) })));
}));
app.post("/api/sos", requireAuth, wrap(async (req, res) => {
  const { lat, lng, location_label } = req.body || {};
  const [r] = await pool.query("INSERT INTO sos_events (user_id, lat, lng, location_label, status) VALUES (?,?,?,?, 'simulated')", [req.userId, lat, lng, location_label]);
  const [rows] = await pool.query("SELECT * FROM sos_events WHERE id = ?", [r.insertId]);
  res.status(201).json({ ...rows[0], lat: Number(rows[0].lat), lng: Number(rows[0].lng) });
}));

// ---- Places (sample data) ----
app.get("/api/places", wrap(async (req, res) => {
  const [rows] = req.query.type
    ? await pool.query("SELECT * FROM places WHERE type = ? ORDER BY distance_km", [req.query.type])
    : await pool.query("SELECT * FROM places ORDER BY distance_km");
  res.json(rows);
}));

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`SafeRoute API on http://localhost:${port}`));
