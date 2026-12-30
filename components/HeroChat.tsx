"use client";

import { useT } from "@/components/Locale";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Pause before each step of the conversation (ms)
const DELAYS = [300, 650, 800, 650];

function Typing({ right }: { right?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={`flex w-fit items-center gap-1 rounded-2xl px-3 py-2.5 ${right ? "ms-auto rounded-ee-sm bg-[#f45151]/70" : "rounded-es-sm bg-neutral-200/80"}`}
      aria-hidden="true"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={`h-1 w-1 rounded-full ${right ? "bg-white" : "bg-neutral-500"}`}
          animate={{ y: [0, -2.5, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </motion.div>
  );
}

/** A two-message conversation that types itself out, no card around it. Remount it to replay. */
export function HeroChat({ client, me, clientAvatar }: { client: string; me: string; clientAvatar: { letter: string; className: string } }) {
  const t = useT();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (phase >= DELAYS.length) return;
    const id = setTimeout(() => setPhase((p) => p + 1), DELAYS[phase]);
    return () => clearTimeout(id);
  }, [phase]);

  return (
    <div className="mb-3 flex min-h-[7.25rem] shrink-0 flex-col justify-end gap-1.5 px-1 text-[11px] leading-snug" role="log" aria-label={t("Client conversation")}>
      {phase >= 1 && (
        <div className="flex items-end gap-1.5">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white ${clientAvatar.className}`}
            aria-hidden="true"
          >
            {clientAvatar.letter}
          </motion.span>
          {phase === 1 && <Typing />}
          {phase >= 2 && (
            <motion.p
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              style={{ originX: 0, originY: 1 }}
              className="max-w-[80%] rounded-2xl rounded-es-sm bg-white px-2.5 py-1.5 text-neutral-700 shadow-sm"
            >
              {t(client)}
            </motion.p>
          )}
        </div>
      )}
      <div className="flex items-end justify-end gap-1.5">
        {phase === 3 && <Typing right />}
        {phase >= 4 && (
          <motion.p
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ originX: 1, originY: 1 }}
            className="max-w-[85%] rounded-2xl rounded-ee-sm bg-[#f45151] px-2.5 py-1.5 text-white"
          >
            {t(me)}
          </motion.p>
        )}
        {phase >= 3 && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[9px] font-semibold text-white"
          >
            R
          </motion.span>
        )}
      </div>
    </div>
  );
}
