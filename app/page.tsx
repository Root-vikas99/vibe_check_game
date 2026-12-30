"use client";
import { useRouter } from "next/navigation";
import { saveState } from "../lib/storage";

export default function Home() {
  const router = useRouter();
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-6">
      <h1 className="text-5xl font-black">
        <span className="highlight">Vibe</span> Check
      </h1>
      <p className="text-sm text-white/60 max-w-xs">
        Entertainment tool. Reports are algorithm-generated and for fun only — not medical,
        psychological, or professional advice. Take it with a pinch of salt.
      </p>
      <button
        className="btn max-w-xs"
        onClick={() => {
          saveState({ adult: true });
          router.push("/home");
        }}
      >
        Enter
      </button>
    </div>
  );
}
