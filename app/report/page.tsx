"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import data from "../../lib/rashi-data.json";
import { resolveRashi } from "../../lib/rashi";
import { computeScore, type ScoreInput } from "../../lib/score";
import { clearState, loadState } from "../../lib/storage";

type Input = ScoreInput & { dob: string; gender: "male" | "female"; moonSign?: string; birthTime?: string };

const BAND_LABEL: Record<string, string> = {
  "High Vibe": "Peak Presence",
  "Balanced Vibe": "Steady Flow",
  "Mixed Vibe": "Warming Up",
  "Low Vibe": "Recharge Mode",
};
const BAND_ICON: Record<string, string> = {
  "High Vibe": "⚡",
  "Balanced Vibe": "🌊",
  "Mixed Vibe": "🌱",
  "Low Vibe": "🌙",
};
const BAR_COLOR: Record<string, string> = {
  sleep: "bg-purple-400",
  screen: "bg-orange-400",
  appBalance: "bg-pink-400",
  activity: "bg-green-400",
  mood: "bg-yellow-300",
};

export default function Report() {
  const router = useRouter();
  const [input, setInput] = useState<Input | null>(null);

  useEffect(() => {
    const s = loadState<{ adult?: boolean; input?: Input }>();
    if (s?.adult && s.input) setInput(s.input);
    else router.replace("/");
  }, [router]);

  if (!input) return null;

  const r = resolveRashi(input);
  const rashi = (data as any)[r.key];
  const content = rashi[input.gender];
  const score = computeScore(input);
  const band = score.band ? BAND_LABEL[score.band] : null;
  const bandIcon = score.band ? BAND_ICON[score.band] : "";

  // Fallback till JSON is updated to paragraph format
  const natureText = content.nature ?? content.traits?.join(" ") ?? "";
  const characterText = content.character ?? content.traits?.join(" ") ?? "";
  const aheadText = content.ahead ?? content.predictions?.join(" ") ?? "";
  const nudgesText = content.nudges ?? content.watchouts?.join(" ") ?? "";

  function exportJson() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ input, score }, null, 2)], { type: "application/json" })
    );
    const a = Object.assign(document.createElement("a"), { href: url, download: "vibe-check.json" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-black text-center"
      >
        Aapka <span className="highlight">Vibe Check</span>
      </motion.h1>

      {score.mode === "scored" ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="card"
        >
          <div className="flex flex-col items-center">
            <ScoreRing value={score.overall!} />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-3 text-lg font-bold"
            >
              {bandIcon} {band}
            </motion.div>
          </div>

          <div className="mt-6 space-y-3">
            {Object.entries(score.components).map(([k, v], i) => (
              <motion.div
                key={k}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize">{k}</span>
                  <span className="font-bold">{Math.round(v as number)}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className={`h-2 rounded-full ${BAR_COLOR[k]}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${v}%` }}
                    transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <p className="text-center">
            You shared very little — here&apos;s your flavor report instead. Add more inputs next time for a full score.
          </p>
        </motion.div>
      )}

      {score.mode === "scored" && score.band === "Low Vibe" && (
        <p className="card text-sm">
          If things feel heavy, Tele-MANAS 14416 / iCall 9152987821 are free, confidential, and open 24/7.
        </p>
      )}

      <Section title="About Your Nature" text={natureText} delay={0.2} />
      <Section title="Character in Depth" text={characterText} delay={0.3} />
      <Section title="What Lies Ahead" text={aheadText} delay={0.4} />
      <Section title="Gentle Nudges" text={nudgesText} delay={0.5} />

      <div className="flex gap-2 pt-4">
        <button className="btn" onClick={exportJson}>
          Export
        </button>
        <button
          className="btn"
          onClick={() => {
            clearState();
            router.push("/");
          }}
        >
          Delete Data
        </button>
      </div>
    </div>
  );
}

function ScoreRing({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const dur = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setDisplay(Math.round(value * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const R = 70;
  const C = 2 * Math.PI * R;

  return (
    <div className="relative w-44 h-44">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={R} stroke="rgba(255,255,255,0.1)" strokeWidth="10" fill="none" />
        <motion.circle
          cx="80"
          cy="80"
          r={R}
          stroke="url(#grad)"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C - (display / 100) * C }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-5xl font-black">{display}</span>
      </div>
    </div>
  );
}

function Section({ title, text, delay }: { title: string; text: string; delay: number }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="card"
    >
      <h2 className="font-bold text-lg mb-2">{title}</h2>
      <p className="leading-relaxed text-white/80">{text}</p>
    </motion.section>
  );
}