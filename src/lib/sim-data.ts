// SIMULATED DATA ONLY. Nothing here comes from real map, lighting or crime services.

export type FactorKey = "lighting" | "roadWidth" | "isolation" | "pedestrians" | "travelTime" | "facilities";

export const FACTOR_LABELS: Record<FactorKey, string> = {
  lighting: "Street lighting",
  roadWidth: "Road width",
  isolation: "Isolation (lower is better)",
  pedestrians: "Pedestrian activity",
  travelTime: "Travel time",
  facilities: "Nearby facilities",
};

// Weights sum to 1
export const FACTOR_WEIGHTS: Record<FactorKey, number> = {
  lighting: 0.25,
  roadWidth: 0.1,
  isolation: 0.2,
  pedestrians: 0.2,
  travelTime: 0.1,
  facilities: 0.15,
};

export type RiskCategory = "Low risk" | "Moderate risk" | "High risk";

export interface SimRoute {
  id: string;
  name: string;
  distanceKm: number;
  minutes: number;
  factors: Record<FactorKey, number>; // each 0-100, already "goodness" (isolation inverted)
  path: [number, number][];
}

export function safetyScore(f: Record<FactorKey, number>): number {
  let s = 0;
  (Object.keys(FACTOR_WEIGHTS) as FactorKey[]).forEach((k) => (s += f[k] * FACTOR_WEIGHTS[k]));
  return Math.round(s);
}

export function riskCategory(score: number): RiskCategory {
  if (score >= 70) return "Low risk";
  if (score >= 50) return "Moderate risk";
  return "High risk";
}

export function explainFactor(k: FactorKey, v: number): string {
  const level = v >= 70 ? "good" : v >= 45 ? "fair" : "poor";
  const text: Record<FactorKey, Record<string, string>> = {
    lighting: { good: "Well-lit streets most of the way.", fair: "Some dim stretches.", poor: "Long unlit sections." },
    roadWidth: { good: "Wide main roads.", fair: "Mix of main and side roads.", poor: "Narrow lanes and alleys." },
    isolation: { good: "Rarely isolated.", fair: "A few quiet stretches.", poor: "Passes isolated areas." },
    pedestrians: { good: "Busy with people.", fair: "Moderate foot traffic.", poor: "Very few people around." },
    travelTime: { good: "Short exposure time.", fair: "Average duration.", poor: "Long time on the road." },
    facilities: { good: "Police, hospitals or shops nearby.", fair: "Some facilities on route.", poor: "Few places to seek help." },
  };
  return text[k][level] ?? "";
}

function seeded(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Deterministic simulated routes for any origin/destination pair. */
export function simulateRoutes(origin: string, destination: string, night: boolean): SimRoute[] {
  const rnd = seeded(origin.toLowerCase() + "|" + destination.toLowerCase());
  const base = 2 + rnd() * 8;
  const r = (lo: number, hi: number) => Math.round(lo + rnd() * (hi - lo));
  const nightPenalty = night ? 15 : 0;
  const defs = [
    { id: "A", name: "Main Road Route", d: 1.15, t: 1.1, prof: [80, 85, 80, 80, 0, 80] as const, y: 30 },
    { id: "B", name: "Fastest Route", d: 1.0, t: 0.85, prof: [55, 55, 50, 55, 0, 55] as const, y: 50 },
    { id: "C", name: "Shortcut via Lanes", d: 0.85, t: 0.95, prof: [35, 30, 35, 35, 0, 35] as const, y: 70 },
  ];
  return defs.map((def) => {
    const distanceKm = +(base * def.d).toFixed(1);
    const minutes = Math.round(distanceKm * 12 * def.t);
    const [l, w, iso, p, , fac] = def.prof;
    const factors: Record<FactorKey, number> = {
      lighting: clamp(r(l - 10, l + 10) - nightPenalty),
      roadWidth: clamp(r(w - 10, w + 10)),
      isolation: clamp(r(iso - 10, iso + 10) - nightPenalty / 2),
      pedestrians: clamp(r(p - 10, p + 10) - nightPenalty),
      travelTime: clamp(100 - minutes),
      facilities: clamp(r(fac - 10, fac + 10)),
    };
    const y = def.y;
    const path: [number, number][] = [
      [10, 85],
      [25 + r(-5, 5), y + 10],
      [50 + r(-5, 5), y],
      [75 + r(-5, 5), y - 15],
      [90, 15],
    ];
    return { id: def.id, name: def.name, distanceKm, minutes, factors, path };
  });
}

const clamp = (n: number) => Math.max(5, Math.min(100, n));

export type PlaceType = "hotel" | "lodge" | "cafe" | "restaurant" | "police" | "hospital" | "pharmacy";

export const PLACE_TYPES: { key: PlaceType; label: string }[] = [
  { key: "hotel", label: "Hotels" },
  { key: "lodge", label: "Lodges" },
  { key: "cafe", label: "Cafés" },
  { key: "restaurant", label: "Restaurants" },
  { key: "police", label: "Police" },
  { key: "hospital", label: "Hospitals" },
  { key: "pharmacy", label: "Pharmacies" },
];

export interface Place {
  id: number;
  name: string;
  type: PlaceType;
  distanceKm: number;
  open24h: boolean;
  phone: string;
  x: number;
  y: number;
}

export const PLACES: Place[] = [
  { id: 1, name: "Harbour View Hotel", type: "hotel", distanceKm: 0.8, open24h: true, phone: "+910000000101", x: 30, y: 40 },
  { id: 2, name: "Lotus Residency", type: "hotel", distanceKm: 1.9, open24h: true, phone: "+910000000102", x: 70, y: 30 },
  { id: 3, name: "Green Leaf Lodge", type: "lodge", distanceKm: 1.2, open24h: true, phone: "+910000000103", x: 55, y: 65 },
  { id: 4, name: "Traveller's Rest Lodge", type: "lodge", distanceKm: 2.6, open24h: false, phone: "+910000000104", x: 82, y: 72 },
  { id: 5, name: "Brew Corner Café", type: "cafe", distanceKm: 0.4, open24h: false, phone: "+910000000105", x: 22, y: 58 },
  { id: 6, name: "Night Owl Café", type: "cafe", distanceKm: 1.1, open24h: true, phone: "+910000000106", x: 48, y: 22 },
  { id: 7, name: "Spice Route Restaurant", type: "restaurant", distanceKm: 0.7, open24h: false, phone: "+910000000107", x: 38, y: 75 },
  { id: 8, name: "Coastal Kitchen", type: "restaurant", distanceKm: 1.6, open24h: false, phone: "+910000000108", x: 65, y: 50 },
  { id: 9, name: "Central Police Station", type: "police", distanceKm: 0.9, open24h: true, phone: "+910000000109", x: 44, y: 45 },
  { id: 10, name: "North Police Outpost", type: "police", distanceKm: 2.2, open24h: true, phone: "+910000000110", x: 78, y: 18 },
  { id: 11, name: "City General Hospital", type: "hospital", distanceKm: 1.4, open24h: true, phone: "+910000000111", x: 60, y: 35 },
  { id: 12, name: "St. Mary's Clinic", type: "hospital", distanceKm: 2.9, open24h: false, phone: "+910000000112", x: 15, y: 25 },
  { id: 13, name: "CarePlus Pharmacy", type: "pharmacy", distanceKm: 0.5, open24h: true, phone: "+910000000113", x: 33, y: 52 },
  { id: 14, name: "MediQuick Pharmacy", type: "pharmacy", distanceKm: 1.8, open24h: false, phone: "+910000000114", x: 72, y: 60 },
];

export const SIM_LOCATION = { label: "MG Road, City Centre (simulated)", lat: 12.9716, lng: 77.5946 };
