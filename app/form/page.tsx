"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import data from "../../lib/rashi-data.json";
import { loadState, saveState } from "../../lib/storage";

const CATS = ["Social", "Entertainment", "Productivity", "Health", "Gaming", "Study", "Other"];
const num = (v: string) => (v === "" || v === undefined ? undefined : Number(v));

export default function Form() {
  const router = useRouter();
  const [f, setF] = useState<Record<string, string>>({});
  const [apps, setApps] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { if (!loadState<{ adult?: boolean }>()?.adult) router.replace("/"); }, [router]);
  const bind = (k: string) => ({ value: f[k] ?? "", onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });

  function submit() {
    if (!f.dob || !f.gender) return setMsg("DOB aur gender dono zaroori hain.");
    const hours = [num(f.sleep), num(f.screen), ...Object.values(apps)];
    if (hours.some((h) => h !== undefined && (h < 0 || h > 24))) return setMsg("Hours 0 se 24 ke beech rakho.");
    const input = { dob: f.dob, gender: f.gender, moonSign: f.moon, birthTime: f.time, sleepHours: num(f.sleep), screenHours: num(f.screen), appHours: apps, activity: num(f.activity), mood: num(f.mood) };
    if (!saveState({ adult: true, input })) return setMsg("Browser storage band hai, report save nahi ho sakti.");
    setMsg("Rashi flavor mix ho raha hai… Vibe meter check ho raha hai…");
    setTimeout(() => router.push("/report"), 1200);
  }

  return (<>
    <h1 className="text-2xl font-black">Apni details do</h1>
    <label className="block">DOB<input type="date" className="field" {...bind("dob")} /></label>
    <div className="flex gap-4">{["male", "female"].map((g) => (
      <label key={g}><input type="radio" name="gender" checked={f.gender === g} onChange={() => setF({ ...f, gender: g })} /> {g === "male" ? "Male" : "Female"}</label>))}</div>
    <label className="block">Moon Sign<select className="field" {...bind("moon")}><option value="">Pata nahi</option>
      {Object.entries(data).map(([k, v]) => <option key={k} value={k}>{v.name} ({v.nameEn})</option>)}</select>
      <small>Pata hai to select karo. Warna hum calculate karenge.</small></label>
    <label className="block">Birth Time, IST (optional)<input type="time" className="field" {...bind("time")} /></label>
    <label className="block">Sleep hours<input type="number" step="0.5" min="0" max="24" className="field" {...bind("sleep")} /></label>
    <label className="block">Screen time hours<input type="number" step="0.5" min="0" max="24" className="field" {...bind("screen")} /></label>
    <fieldset className="card"><legend>App usage (hours)</legend>{CATS.map((c) => (
      <label key={c} className="block">{c}<input type="number" step="0.5" min="0" max="24" className="field"
        onChange={(e) => { const next = { ...apps }; if (e.target.value) next[c] = Number(e.target.value); else delete next[c]; setApps(next); }} /></label>))}</fieldset>
    {["activity", "mood"].map((k) => (
      <label key={k} className="block capitalize">{k}: {f[k] ?? "not set"}
        <input type="range" min="1" max="5" className="w-full" value={f[k] ?? 3} onChange={(e) => setF({ ...f, [k]: e.target.value })} onClick={(e) => setF({ ...f, [k]: e.currentTarget.value })} /></label>))}
    <p className="text-yellow-200">{msg}</p>
    <button className="btn" onClick={submit}>Generate Report</button>
  </>);
}
