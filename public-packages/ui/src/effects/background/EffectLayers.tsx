import "./background.css";

import { LoginOrbitArtwork } from "../../icons";
import { OrbitArtwork } from "../../icons/OrbitArtwork";
import { cn } from "../../styles/cn";
import type { BackgroundEffect, BackgroundImage } from "../../theme/variables/background";
import { FoldEffect } from "./FoldEffect";
import { HaloEffect } from "./HaloEffect";
import { layerBase } from "./layers";
import { Orbit } from "./Orbit";

/** Light and texture drawn by theme `effects/backgrounds.css`, keyed on `data-background-effect`. */
export function EffectLayer({
  as: Element = "div",
  effect,
}: {
  as?: "div" | "span";
  effect: Exclude<BackgroundEffect, "none">;
}) {
  return (
    <Element
      aria-hidden="true"
      className={cn(layerBase)}
      data-background-effect={effect}
      data-layer="effect"
    >
      {effect === "milky-way" ? <OrbitArtwork /> : null}
      {effect === "login-orbit" ? <LoginOrbitArtwork /> : null}
      {effect === "halo" ? <HaloEffect /> : null}
      {effect === "fold" ? <FoldEffect /> : null}
      {/* {effect === "home-orbit" ? (
        <Orbit
          className="absolute top-[53.5%] right-[6.6%] w-[35.4%] max-w-[510px] -translate-y-1/2 max-[767px]:top-auto max-[767px]:right-6 max-[767px]:bottom-6 max-[767px]:left-6 max-[767px]:mx-auto max-[767px]:w-auto max-[767px]:translate-y-0"
          variant="rings"
        />
      ) : null} */}
      {effect === "orbit" ? <Orbit variant="page" /> : null}
      {effect === "orbit-beam" ? <Orbit variant="beam" /> : null}
    </Element>
  );
}

/** Monochrome SVG artwork drawn by theme `effects/backgrounds.css`, keyed on `data-background-image`. */
export function ImageLayer({ image }: { image: BackgroundImage }) {
  return (
    <div
      aria-hidden="true"
      className={cn(layerBase)}
      data-background-image={image}
      data-layer="image"
    />
  );
}
