// biome-ignore-all lint/a11y/useSemanticElements: the steps form a named group, not form fields, so fieldset would imply controls.
"use client";

import { domAnimation, LazyMotion, m } from "framer-motion";

import { useUiText } from "../../../layout/locale";
import { motionDurations, motionEasings } from "../../../motion/tokens";
import { cn } from "../../../styles/cn";
import { Typography } from "../../../typography/typography";
import type { ScrollProcessProps, ScrollProcessStep } from "../types";
import { useProcessSelection } from "../useProcessSelection";
import { OrbitNode, orbitRadius } from "./OrbitNode";
import { orbitStepAngle, useOrbitScroll } from "./useOrbitScroll";

const orbitCenterX = -0.6 * orbitRadius;

export function ScrollProcessPinned({
  steps,
  variant,
  label,
  className,
  step,
  defaultStep,
  onStepChange,
  container,
  getStepLabel: getStepLabelProp,
  ...props
}: ScrollProcessProps) {
  const uiText = useUiText("scrollProcessPinned");
  const continuous = variant === "continuous-orbit";
  const count = steps.length;
  const getStepLabel =
    getStepLabelProp ??
    ((step: number, count: number) =>
      uiText("stepStepCount", "Step {step} of {count}", { count, step }));
  const { active, order, select } = useProcessSelection({ defaultStep, onStepChange, step, steps });
  const { contentRef, outerRef, goTo, viewport, rotation } = useOrbitScroll({
    active,
    container,
    continuous,
    count,
    order,
    select,
  });

  function stepContent(item: ScrollProcessStep, index: number) {
    return (
      <>
        <div data-slot="scroll-process-heading">
          <Typography
            as="p"
            className="text-sm font-medium text-muted-foreground"
            variant="inherit"
          >
            {getStepLabel(index + 1, count)}
          </Typography>
          <Typography
            as="h3"
            className="mt-s text-xl font-semibold text-foreground"
            variant="inherit"
          >
            {item.title}
          </Typography>
        </div>
        {item.description ? (
          <div className="mt-s text-base text-muted-foreground">{item.description}</div>
        ) : null}
        {item.media ? <div className="mt-md">{item.media}</div> : null}
      </>
    );
  }

  const current = steps[active];
  const wheelSize = orbitRadius * 2;

  return (
    <LazyMotion features={domAnimation}>
      <div
        aria-label={label}
        className={cn("relative min-w-0", className)}
        data-mode="pinned"
        data-slot="scroll-process"
        role="group"
        {...props}
      >
        <div
          className="relative"
          data-slot="scroll-process-track"
          ref={outerRef}
          style={continuous ? undefined : { height: count * viewport }}
        >
          <div
            className={cn(
              "grid gap-lg md:grid-cols-[minmax(0,_1fr)_minmax(0,_1.4fr)]",
              !continuous && "sticky top-0 items-center overflow-hidden",
            )}
            data-slot="scroll-process-stage"
            style={continuous ? undefined : { height: viewport }}
          >
            <nav
              aria-label={label}
              className={cn(
                "min-w-0 overflow-clip",
                continuous ? "sticky top-0 self-start" : "relative h-full",
              )}
              style={continuous ? { height: viewport } : undefined}
            >
              <m.div
                className="absolute"
                data-slot="scroll-process-orbit"
                style={{
                  height: wheelSize,
                  left: orbitCenterX - orbitRadius,
                  rotate: rotation,
                  top: viewport / 2 - orbitRadius,
                  width: wheelSize,
                }}
              >
                {steps.map((item, index) => (
                  <OrbitNode
                    active={index === active}
                    angle={index * orbitStepAngle}
                    key={item.id}
                    onSelect={() => goTo(index)}
                    rotation={rotation}
                    title={item.title}
                  />
                ))}
              </m.div>
            </nav>
            {continuous ? (
              <div className="relative min-w-0" ref={contentRef}>
                {steps.map((item, index) => (
                  <section
                    data-slot="scroll-process-step"
                    key={item.id}
                    style={{ minHeight: viewport }}
                  >
                    {stepContent(item, index)}
                  </section>
                ))}
              </div>
            ) : (
              <div className="min-w-0 pe-md">
                <m.div
                  animate={{ opacity: 1, y: 0 }}
                  data-slot="scroll-process-content"
                  initial={{ opacity: 0, y: 8 }}
                  key={current?.id}
                  transition={{
                    duration: motionDurations.base / 1000,
                    ease: motionEasings.standard,
                  }}
                >
                  {current && stepContent(current, active)}
                </m.div>
              </div>
            )}
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
