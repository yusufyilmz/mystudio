"use client";

import { useEffect, useRef } from "react";

import { cn } from "../../styles/cn";
import { mouseCircleStyles } from "./styles";

/** Follow the pointer across the page or within a positioned parent. */
export function MouseCircle({ scope = "page" }: { scope?: "page" | "parent" }) {
  const bounds = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = glow.current;
    if (!node) return;

    const layer = scope === "parent" ? bounds.current : null;
    const target = layer?.parentElement ?? document.documentElement;
    const motion = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const hide = () => {
      node.style.opacity = "0";
    };
    const move = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType !== "mouse") return;
      let { clientX: x, clientY: y } = event;
      if (layer) {
        const rect = layer.getBoundingClientRect();
        x = (x - rect.left) * (layer.clientWidth / rect.width || 1);
        y = (y - rect.top) * (layer.clientHeight / rect.height || 1);
      }
      node.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      node.style.opacity = "1";
    };

    target.addEventListener("pointermove", move, { passive: true });
    target.addEventListener("pointerleave", hide);
    motion.addEventListener("change", hide);
    return () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerleave", hide);
      motion.removeEventListener("change", hide);
    };
  }, [scope]);

  const circle = (
    <div
      aria-hidden="true"
      className={cn(mouseCircleStyles.glow, scope === "parent" && "absolute")}
      data-slot="mouse-circle"
      ref={glow}
    />
  );

  return scope === "parent" ? (
    <div
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
      ref={bounds}
    >
      {circle}
    </div>
  ) : (
    circle
  );
}
