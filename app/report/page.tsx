"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Disclaimer from "../../components/Disclaimer";
import data from "../../lib/rashi-data.json";
import { resolveRashi } from "../../lib/rashi";
import { computeScore, type ScoreInput } from "../../lib/score";
import { clearState, loadState } from "../../lib/storage";

type Input = ScoreInput & { dob: string; gender: "male" | "female"; moonSign?: string; birthTime?: string };
const LABEL = { moon_manual: "Moon Rashi (aapne select kiya)", moon_calculated: "Moon Rashi (calculate)", sun_approx: "Sun Rashi (approx, sirf date se)" };

export default function Report() {
  const router = useRouter();
  const [input, setInput] = useState<Input | null>(null);
  useEffect(() => {
    const s = loadState<{ adult?: boolean; input?: Input }>();
    if (s?.adult && s.input) setInput(s.input); else router.replace("/");
  }, [router]);
  if (!input) return null;

  const r = resolveRashi(input);
  const rashi = data[r.key];
  const content = rashi[input.gender];
  const score = computeScore(input);

  function exportJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ input, rashi: r, score }, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "vibe-check.json" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (<>
    <h1 className="text-2xl font-black">Aapka <span className="highlight">Vibe Check</span> ✨</h1>
    <p>Rashi: {rashi.name} — {LABEL[r.method]}</p>
    {score.mode === "scored" ? (
      <div className="card"><p className="text-6xl font-black">{score.overall}</p><p>{score.band}</p>
        {Object.entries(score.components).map(([k, v]) => (
          <div key={k} className="mt-2 text-sm">{k}: {Math.round(v)}
            <div className="h-2 rounded bg-white/10"><div className="h-2 rounded bg-white" style={{ width: `${v}%` }} /></div></div>))}
      </div>
    ) : <p className="card">Aapne kaafi kam data diya — isliye abhi numeric score nahi de rahe. Ye sirf flavor report hai.</p>}
    {score.band === "Low Vibe" && <p className="card">Koi baat nahi. Ek chhota experiment try karo, jaise thodi walk ya time pe sona. Baat karni ho: Tele-MANAS 14416, iCall 9152987821.</p>}
    <section className="card"><h2 className="font-bold">Aapke baare mein</h2><p>{rashi.about}</p></section>
    {(["traits", "predictions", "watchouts"] as const).map((k) => (
      <section key={k} className="card"><h2 className="font-bold capitalize">{k}</h2><ul className="list-disc pl-5">{content[k].map((t) => <li key={t}>{t}</li>)}</ul></section>))}
    <p className="italic">{content.funLine}</p>
    <Disclaimer />
    <button className="btn" onClick={exportJson}>Export</button>
    <button className="btn" onClick={() => { clearState(); router.push("/"); }}>Delete Data</button>
  </>);
}
