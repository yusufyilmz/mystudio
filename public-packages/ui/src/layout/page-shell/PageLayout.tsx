import { Children, type ReactNode } from "react";

// Imported from their own files, so a page only loads the effects it draws.
import { PaperBurst } from "../../effects/celebration/PaperBurst";
import type { ForegroundOptions } from "../../effects/foreground";
import { Navigator } from "../../effects/navigator/Navigator";
import type { NavigatorProps } from "../../effects/navigator/types";
import { MouseCircle } from "../../effects/pointer/MouseCircle";
import { ScrollMotion, type ScrollVariant } from "../../effects/scroll/ScrollMotion";
import { WithScrollControls } from "../../navigation/scroll-controls/WithScrollControls";
import { SkipLink } from "../../navigation/skip-link/SkipLink";
import { cn } from "../../styles/cn";
import { themeScopeAttributes } from "../../theme/providers/theme-scope/attributes";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope/ThemeScopeProvider";
import type { ThemeScopeProps } from "../../theme/providers/theme-scope/types";
import { cleanThemePreferences, interfaceThemePresets } from "../../theme/variables";
import type { BackgroundOptions } from "../background/types";
import { PageBackground } from "./PageBackground";
import { type PageDocumentProps, PageShell } from "./PageShell";

export type PageLayoutProps = PageFrameProps &
  Partial<PageDocumentProps> &
  Pick<ThemeScopeProps, "theme" | "brand" | "appearance">;

export type PageFrameProps = {
  children: ReactNode;
  /** The site's header, above `main`. */
  header?: ReactNode;
  /** The site's footer, below `main`. */
  footer?: ReactNode;
  /** A floating helper, such as an assistant launcher. It sits outside `main`. */
  companion?: ReactNode;
  /** Fixed artwork behind the header, content and footer. */
  background?: BackgroundOptions;
  /** Floating effects and scroll controls above the page content. */
  foreground?: ForegroundOptions;
  /** Apply motion to each direct child of main, leaving the header and footer still. */
  scrollVariant?: ScrollVariant;
  /** A rail of the page's sections. Only a client component can pass its functions. */
  navigator?: boolean | NavigatorProps;
  /** Words of the skip link. */
  skipLabel?: string;
};

/** The page landmarks and effects inside a document owned by an outer layout. */
export function PageFrame({
  background,
  children,
  companion,
  footer,
  foreground,
  header,
  navigator: rail,
  scrollVariant = false,
  skipLabel,
}: PageFrameProps) {
  const { celebration, pointerCircle, ...scrollControls } = foreground ?? {};

  return (
    <>
      {background && <PageBackground {...background} />}
      {/* Steps aside when the page brings its own link, unless it only previews such a page. */}
      <SkipLink
        className="[&:has(~div_main_[data-slot=skip-link]):not(:has(~div_main_[data-keep-skip-link]))]:hidden"
        href="#page-content"
      >
        {skipLabel}
      </SkipLink>
      <WithScrollControls {...scrollControls}>
        <div className="flex min-h-svh flex-col" data-page-frame="">
          {header}
          {/* A full screen of content keeps the footer below the first view. */}
          <main
            className={cn("w-full flex-1", footer && "min-h-svh")}
            id="page-content"
            tabIndex={-1}
          >
            {scrollVariant !== false && scrollVariant.length > 0
              ? Children.map(children, (child, index) =>
                  child == null ? null : (
                    <ScrollMotion data-page-motion="" index={index} variant={scrollVariant}>
                      {child}
                    </ScrollMotion>
                  ),
                )
              : children}
          </main>
          {footer}
        </div>
        `{" "}
      </WithScrollControls>
      ` {companion}
      {pointerCircle ? <MouseCircle /> : null}
      {rail ? <Navigator {...(rail === true ? {} : rail)} /> : null}
      {celebration ? (
        <div className="pointer-events-none fixed inset-0 z-50">
          <PaperBurst {...celebration} />
        </div>
      ) : null}
    </>
  );
}

/**
 * The frame of every page, used once in an app's root layout: the document, the skip link, the
 * header, the page's one `main`, the footer and page effects. Pages render their content alone.
 */
export function PageLayout({
  appearance,
  attributes,
  bodyClassName = "bg-background text-foreground",
  bootScript,
  brand,
  className,
  embed = false,
  lang = "en",
  mode,
  structuredData,
  style,
  theme,
  ...frame
}: PageLayoutProps) {
  const page = <PageFrame {...frame} />;

  if (embed) {
    return (
      <ThemeScopeProvider
        {...attributes}
        appearance={appearance}
        brand={brand}
        className={cn(className, bodyClassName, frame.background && "relative isolate")}
        data-page-embed=""
        lang={lang}
        mode={mode}
        style={style}
        theme={theme}
      >
        {page}
      </ThemeScopeProvider>
    );
  }

  const { style: themeStyle, ...themed } = themeScopeAttributes({
    appearance: {
      ...(theme ? interfaceThemePresets[theme] : undefined),
      ...cleanThemePreferences(appearance),
    },
    brand,
    mode: mode ?? "light",
    theme,
  });

  return (
    <PageShell
      attributes={{ ...attributes, ...themed }}
      bodyClassName={bodyClassName}
      bootScript={bootScript}
      className={className}
      lang={lang}
      mode={mode}
      structuredData={structuredData}
      style={{ ...themeStyle, ...style }}
    >
      {page}
    </PageShell>
  );
}
