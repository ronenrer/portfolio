"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isProjectHover, setIsProjectHover] = useState(false);

  useEffect(() => {
    const updateMousePosition = (e: globalThis.MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: globalThis.MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-cursor="project"]')) {
        setIsProjectHover(true);
      } else {
        setIsProjectHover(false);
      }
    };

    window.addEventListener("mousemove", updateMousePosition);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  return (
    <AnimatePresence>
      {isProjectHover && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1, x: mousePosition.x - 64, y: mousePosition.y - 64 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 400, damping: 28, mass: 0.5 }}
          className="fixed top-0 left-0 w-[128px] h-[128px] rounded-full pointer-events-none z-[9999] hidden md:flex items-center justify-center backdrop-blur-sm shadow-sm overflow-hidden bg-white/90 border border-black/10"
        >
          <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-widest text-center leading-tight">
            View<br />
            Case Study
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
