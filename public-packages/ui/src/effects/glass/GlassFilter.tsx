"use client";

import { useId, useLayoutEffect, useRef } from "react";

import { glassMap } from "./glass-map";

/** Mount inside the glass surface, including slotted links. The caller keeps its own ref. */
export function GlassFilter({
  refraction = 0.5,
  blur = 1,
  saturation = 1.6,
}: {
  refraction?: number;
  blur?: number;
  saturation?: number;
}) {
  const id = `glass-${useId()}`;
  const filter = useRef<SVGFilterElement>(null);

  useLayoutEffect(() => {
    const node = filter.current;
    const target = node?.closest<HTMLElement>(".liquid-glass");
    const image = node?.querySelector("feImage");
    const lens = node?.querySelector("feDisplacementMap");
    if (!target || !image || !lens || typeof ResizeObserver === "undefined") return;
    // Safari and Firefox accept some filter syntax but cannot refract a backdrop.
    if (
      !globalThis.CSS?.supports?.("backdrop-filter", 'url("#glass")') ||
      CSS.supports("-webkit-backdrop-filter", "blur(1px)") ||
      CSS.supports("-moz-appearance", "none")
    ) {
      return;
    }

    let previous = "";
    const update = () => {
      const { offsetWidth: width, offsetHeight: height } = target;
      if (!width || !height) return;
      const corner = getComputedStyle(target).borderTopLeftRadius;
      const length = Number.parseFloat(corner) * (corner.endsWith("%") ? width / 100 : 1);
      const radius = Math.min(width / 2, height / 2, length || 0);
      const size = `${width}:${height}:${radius}`;
      if (previous === size) return;
      const map = glassMap(width, height, radius);
      if (!map) return;
      previous = size;
      image.setAttribute("width", String(width));
      image.setAttribute("height", String(height));
      image.setAttribute("href", map.href);
      // Displacements span half the SVG scale on each side of the neutral value.
      lens.setAttribute("scale", String(2 * map.rim * 0.8 * refraction));
      // Scale the balanced theme's 12px material blur down to the requested lens blur.
      target.style.setProperty(
        "--glass-lens",
        `blur(calc(var(--effect-glass-blur) * ${blur} / 12)) url("#${id}") saturate(${saturation})`,
      );
    };

    update();
    const resize = new ResizeObserver(update);
    resize.observe(target, { box: "border-box" });
    const shape = new MutationObserver(update);
    shape.observe(target, { attributeFilter: ["class", "style"] });
    return () => {
      resize.disconnect();
      shape.disconnect();
      target.style.removeProperty("--glass-lens");
    };
  }, [blur, id, refraction, saturation]);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute size-0"
      focusable="false"
      height="0"
      width="0"
    >
      <defs>
        <filter
          colorInterpolationFilters="sRGB"
          height="100%"
          id={id}
          ref={filter}
          width="100%"
          x="0"
          y="0"
        >
          <feImage preserveAspectRatio="none" result="rim" x="0" y="0" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="rim"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
