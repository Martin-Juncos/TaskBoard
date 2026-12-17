"use client";

import { animate, scrambleText } from "animejs";
import { useEffect, useRef } from "react";

const name = "TaskBoard";

export function TaskBoardName({ className }: { className?: string }) {
  const visualName = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = visualName.current;
    if (!element) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: ReturnType<typeof animate> | undefined;

    // Tras cada revelado, el nombre queda legible hasta el siguiente pulso.
    const play = () => {
      if (reducedMotion.matches) return;

      animation = animate(element, {
        innerHTML: scrambleText({ text: name, chars: "A-Z0-9", duration: 650 }),
      });
    };

    play();
    const interval = window.setInterval(play, 5000);

    return () => {
      window.clearInterval(interval);
      animation?.revert();
      element.textContent = name;
    };
  }, []);

  return (
    <span className={className} style={{ fontFamily: "var(--font-space-mono)" }}>
      <span className="sr-only">{name}</span>
      <span ref={visualName} aria-hidden="true">{name}</span>
    </span>
  );
}
