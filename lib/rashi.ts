import { EclipticGeoMoon } from "astronomy-engine";
import data from "./rashi-data.json";

export type RashiKey = keyof typeof data;
export type Method = "moon_manual" | "moon_calculated" | "sun_approx";
const KEYS = Object.keys(data) as RashiKey[];
const IST_MINUTES = 330; // UTC+5:30

// IST date + time -> UTC Date
function istToUtc(dob: string, time: string): Date {
  const [y, m, d] = dob.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, h, min) - IST_MINUTES * 60_000);
}

// Lahiri ayanamsa, linear approximation
function ayanamsa(date: Date): number {
  const years = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86_400_000);
  return 23.853 + 0.013969 * years;
}

export function getMoonRashi(dob: string, time: string): RashiKey {
  const utc = istToUtc(dob, time);
  const sidereal = (EclipticGeoMoon(utc).lon - ayanamsa(utc) + 360) % 360;
  return KEYS[Math.floor(sidereal / 30)];
}

export function getSunRashi(dob: string): RashiKey {
  const md = dob.slice(5);
  return KEYS.find((key) => {
    const [start, end] = data[key].sunDates;
    return start <= end ? md >= start && md <= end : md >= start || md <= end;
  })!;
}

export function resolveRashi(input: { dob: string; moonSign?: string; birthTime?: string }): { key: RashiKey; method: Method } {
  const { dob, moonSign, birthTime } = input;
  if (moonSign && KEYS.includes(moonSign as RashiKey)) {
    return { key: moonSign as RashiKey, method: "moon_manual" };
  }
  if (birthTime) return { key: getMoonRashi(dob, birthTime), method: "moon_calculated" };
  // No birth time: accept only if the Moon stayed in one rashi all day
  const start = getMoonRashi(dob, "00:00");
  if (start === getMoonRashi(dob, "23:59")) return { key: start, method: "moon_calculated" };
  return { key: getSunRashi(dob), method: "sun_approx" };
}
