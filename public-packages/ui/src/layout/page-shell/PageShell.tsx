import type { CSSProperties, ReactNode } from "react";

import { JsonLd } from "../../seo/JsonLd";
import type { BackgroundOptions } from "../background/types";
import { PageBackground } from "./PageBackground";

/** Document settings shared by PageShell and PageLayout. */
export type PageDocumentProps = {
  /** Theme selectors such as `data-theme` and `data-accent`. Undefined values are left out. */
  attributes?: Record<`data-${string}`, string | undefined>;
  bodyClassName?: string;
  /**
   * Trusted script that runs before first paint, typically to restore a saved theme.
   * Escape any data you put inside it.
   */
  bootScript?: string;
  /** Classes for `html`, such as font variables. */
  className?: string;
  /** Render a scoped `div` for Storybook and other hosts that already own `html` and `body`. */
  embed?: boolean;
  /** Document language. PageLayout defaults to English. */
  lang: string;
  /** Defaults to light for a document. An embedded frame without it follows the host page. */
  mode?: "light" | "dark";
  structuredData?: unknown;
  style?: CSSProperties & Record<`--${string}`, string>;
};

export type PageShellProps = PageDocumentProps & {
  /** Fixed artwork behind the page. Omit to leave the backdrop empty. */
  background?: BackgroundOptions;
  /** The page, wrapped in the host's providers. */
  children: ReactNode;
};

/** The document frame. The host supplies its theme values, scripts and providers. */
export function PageShell({
  attributes,
  background,
  bodyClassName,
  bootScript,
  children,
  className,
  embed = false,
  lang,
  mode,
  structuredData,
  style,
}: PageShellProps) {
  const classes = [className, mode === "dark" && "dark"].filter(Boolean);
  const frame = { ...attributes, "data-mode": mode, lang, style };
  const backdrop = background ? <PageBackground {...background} /> : null;

  if (embed) {
    const embedded = [...classes, bodyClassName, backdrop && "relative isolate"];
    return (
      <div
        {...frame}
        className={embedded.filter(Boolean).join(" ") || undefined}
        data-page-embed=""
      >
        {backdrop}
        {children}
      </div>
    );
  }

  return (
    <html
      {...frame}
      className={classes.join(" ") || undefined}
      data-mode={mode ?? "light"}
      suppressHydrationWarning
    >
      <body className={bodyClassName}>
        {bootScript ? <script>{bootScript}</script> : null}
        {structuredData ? <JsonLd data={structuredData} preserveContext /> : null}
        {backdrop}
        {children}
      </body>
    </html>
  );
}
