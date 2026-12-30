import config from "./score-config.json";

export interface ScoreInput {
  sleepHours?: number;
  screenHours?: number;
  appHours?: Record<string, number>; // category -> hours
  activity?: number; // 1-5, undefined = not set
  mood?: number; // 1-5, undefined = not set
}
export type Component = keyof typeof config.weights;

const clamp = (x: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, x));
const level = (l?: number) => (l === undefined ? undefined : clamp(((l - 1) / 4) * 100));

function appBalance(hours?: Record<string, number>): number | undefined {
  const values = Object.values(hours ?? {}).filter((v) => v > 0);
  const total = values.reduce((a, b) => a + b, 0);
  if (!total) return undefined;
  return clamp(100 - Math.max(0, Math.max(...values) / total - 0.5) * 120);
}

export function computeScore(i: ScoreInput) {
  const all: Record<Component, number | undefined> = {
    sleep: i.sleepHours === undefined ? undefined : clamp(100 - Math.abs(i.sleepHours - 7.5) * 18),
    screen: i.screenHours === undefined ? undefined : clamp(100 - Math.max(0, i.screenHours - 4) * 10),
    appBalance: appBalance(i.appHours),
    activity: level(i.activity),
    mood: level(i.mood),
  };
  const components = Object.fromEntries(
    Object.entries(all).filter(([, v]) => v !== undefined),
  ) as Partial<Record<Component, number>>;
  const names = Object.keys(components) as Component[];

  if (names.length < config.limitedDataMinOptional) {
    return { mode: "flavor_only" as const, overall: null, band: null, components };
  }
  const weight = names.reduce((s, n) => s + config.weights[n], 0);
  const overall = Math.round(names.reduce((s, n) => s + components[n]! * config.weights[n], 0) / weight);
  const { high, balanced, mixed } = config.bands;
  const band =
    overall >= high ? "High Vibe" : overall >= balanced ? "Balanced Vibe" : overall >= mixed ? "Mixed Vibe" : "Low Vibe";
  return { mode: "scored" as const, overall, band, components };
}
