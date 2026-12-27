import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { useMotionValue } from "framer-motion";

import { readScrollMetrics } from "../../../hooks/scroll/scroll-metrics";
import { useScroll } from "../../../hooks/scroll/useScroll";
import type { ScrollProcessProps } from "../types";
import type { useProcessSelection } from "../useProcessSelection";
import {
  continuousProgress,
  orbitRotation,
  scrollTargetForStep,
  stepIndexForProgress,
} from "./scroll-process-math";

export const orbitStepAngle = 40;

type OrbitOptions = ReturnType<typeof useProcessSelection> &
  Pick<ScrollProcessProps, "container"> & {
    count: number;
    continuous: boolean;
  };

export function useOrbitScroll({
  active,
  order,
  select,
  container,
  count,
  continuous,
}: OrbitOptions) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState(() =>
    typeof window === "undefined" ? 0 : window.innerHeight,
  );
  const rotation = useMotionValue(-active * orbitStepAngle);
  const pending = useRef<{ index: number; until: number } | null>(null);
  const previousOrder = useRef(order);
  const offsets = useRef<number[]>([]);
  const lastStep = useRef(active);

  const read = useCallback(
    (root: HTMLElement | null, track: HTMLDivElement, scrolling: boolean) => {
      const { height } = readScrollMetrics(root);
      if (!scrolling) {
        setViewport(height);
        const content = contentRef.current;
        if (content)
          offsets.current = Array.from(
            content.children,
            (child) => (child as HTMLElement).offsetTop,
          );
      }
      const distance = (root?.getBoundingClientRect().top ?? 0) - track.getBoundingClientRect().top;
      const range = track.offsetHeight - height;
      if (height <= 0 || range <= 0) return;
      // Respect the initial selection until the track is entered. A restored
      // scroll position inside the track should work without a scroll event.
      if (!scrolling && (distance <= 0 || distance > range)) return;
      const progress = continuous
        ? continuousProgress(distance, height, offsets.current)
        : distance / range;
      rotation.set(orbitRotation(progress, count, orbitStepAngle));
      const next = stepIndexForProgress(progress, count);
      // Ignore intermediate steps while a press scrolls to its target.
      const jump = pending.current;
      if (jump && next !== jump.index && performance.now() < jump.until) return;
      pending.current = null;
      if (next !== lastStep.current) {
        lastStep.current = next;
        select(next);
      }
    },
    [continuous, count, rotation, select],
  );

  const outerRef = useScroll<HTMLDivElement>(read, container ?? null, true);

  const move = useCallback(
    (index: number, behavior: ScrollBehavior) => {
      const track = outerRef.current;
      if (!track) return;
      const root = container?.current ?? null;
      const { height, top } = readScrollMetrics(root);
      const bounds = track.getBoundingClientRect();
      const origin = root?.getBoundingClientRect().top ?? 0;
      // A data update must never scroll a distant process into view.
      if (behavior === "instant" && (bounds.bottom <= origin || bounds.top >= origin + height))
        return;
      const sectionTop = bounds.top - origin + top;
      const section = contentRef.current?.children[index];
      const target =
        section instanceof HTMLElement
          ? sectionTop + section.offsetTop
          : scrollTargetForStep({
              count,
              sectionHeight: track.offsetHeight,
              sectionTop,
              stepIndex: index,
              viewport: height,
            });
      pending.current = { index, until: performance.now() + 1500 };
      (root ?? window).scrollTo({ behavior, top: target });
    },
    [container, count, outerRef],
  );

  useLayoutEffect(() => {
    lastStep.current = active;
    if (previousOrder.current === order) return;
    previousOrder.current = order;
    pending.current = null;
    rotation.set(-active * orbitStepAngle);
    move(active, "instant");
  }, [active, order, move, rotation]);

  function goTo(index: number) {
    lastStep.current = index;
    select(index);
    move(index, "smooth");
  }
  return { contentRef, goTo, outerRef, rotation, viewport };
}
