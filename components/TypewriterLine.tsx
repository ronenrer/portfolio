"use client";

import { useEffect, useRef, useState } from "react";

const TYPE_MS = 38;

function useTypewriter(fullText: string) {
  const [displayed, setDisplayed] = useState("");
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clear = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };

    const tick = () => {
      if (indexRef.current < fullText.length) {
        indexRef.current += 1;
        setDisplayed(fullText.slice(0, indexRef.current));
        timerRef.current = setTimeout(tick, TYPE_MS);
      }
    };

    indexRef.current = 0;
    setDisplayed("");
    tick();

    return clear;
  }, [fullText]);

  return displayed;
}

export function TypewriterLine({ text, className }: { text: string; className?: string }) {
  const displayed = useTypewriter(text);
  const isComplete = displayed.length === text.length;

  return (
    <span
      className={`relative block transition-opacity duration-700 ease-out ${className ?? ""} ${
        isComplete ? "opacity-100" : "opacity-40"
      }`}
    >
      <span className="invisible select-none" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0" aria-live="polite" aria-atomic="true">
        {displayed}
        {!isComplete && (
          <span
            className="ml-px inline-block w-[3px] translate-y-[0.06em] bg-current align-middle animate-pulse opacity-60"
            aria-hidden="true"
          />
        )}
      </span>
    </span>
  );
}
