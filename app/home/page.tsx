"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function Landing() {
  const router = useRouter();
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
      <motion.div
        className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-purple-600/30 blur-3xl"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-orange-500/30 blur-3xl"
        animate={{ scale: [1.2, 1, 1.2] }}
        transition={{ duration: 6, repeat: Infinity }}
      />

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-black relative z-10"
      >
        <span className="highlight">Vibe</span> Check
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-white/70 max-w-sm relative z-10"
      >
        A playful personality &amp; wellness reflection tool — in 60 seconds.
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-sm text-white/50 max-w-sm relative z-10"
      >
        Answer a few quick questions about your lifestyle. Get a fun, reflective report about your
        nature, character, and what might be ahead. Entertainment only.
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="btn max-w-xs relative z-10"
        onClick={() => router.push("/form")}
      >
        Check Your Vibe
      </motion.button>
    </div>
  );
}
