"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export function LiveThinkingWidget() {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' LOCAL');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.8 }}
      className="p-5 border border-arch bg-surface/40 backdrop-blur-md w-full relative group transition-colors hover:bg-surface-hover hover:border-border/50 shadow-sm"
    >
      <div className="flex items-center gap-3 mb-3 border-b border-arch pb-3">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f45151] opacity-70"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#f45151] shadow-[0_0_8px_#f45151]"></span>
        </span>
        <span className="font-mono text-[10px] text-primary uppercase tracking-widest font-bold">
          Live Log // {timeStr}
        </span>
      </div>
      <div className="font-mono text-xs md:text-sm text-primary leading-relaxed flex flex-col gap-1">
        <span className="text-muted uppercase tracking-widest text-[9px] font-bold">Current Focus:</span>
        <p className="font-medium tracking-tight mt-1">
          Architecting state-driven AI agents that evaluate complex UI logic before generating code. Mastering high-performance motion architectures. <span className="animate-pulse">_</span>
        </p>
      </div>
    </motion.div>
  );
};