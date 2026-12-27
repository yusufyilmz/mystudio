import type { ComponentProps, ReactNode } from "react";

import { Braces, Database, Layers, Terminal, Workflow } from "lucide-react";

import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";

export type CardToolsState = "rest" | "hover";

export type CardTool = {
  /** Icon from the icon library. It is decorative; `label` names the tool. */
  icon: ReactNode;
  /** Accessible name. Always required, even for icons that only lift. */
  label: string;
  /** Optional link to the tool. A linked tool is reachable by keyboard. */
  href?: string;
};

export type CardToolsProps = Omit<ComponentProps<"article">, "title"> & {
  /** Figma `state`. `hover` previews the wave without a pointer. */
  state?: CardToolsState;
  /** Figma `Title`. */
  title: ReactNode;
  /** Figma `Description`. */
  description?: ReactNode;
  /** Omit to show the five decorative icons. Pass an empty array for no icons. */
  tools?: CardTool[];
};

const defaultIcons = [Terminal, Braces, Layers, Workflow, Database];

function waveStyle(index: number) {
  return { animationDelay: `${index * 100}ms` };
}

const tileClass =
  "flex size-9 items-center justify-center rounded-md border border-border/75 bg-card text-foreground";

/**
 * Titled card with a row of tool icons. The icons lift when the card is hovered or a tool is
 * focused, so keyboard users get the same cue as pointer users.
 */
export function CardTools({
  className,
  description,
  state = "rest",
  title,
  tools,
  ...props
}: CardToolsProps) {
  const waveClass =
    state === "hover"
      ? "motion-tool-wave"
      : "[@media(pointer:fine)]:group-hover/tools:motion-tool-wave";

  return (
    <article
      className={cn(
        "group/tools flex min-w-0 flex-col gap-s rounded-md border border-border/75 bg-card p-md text-card-foreground shadow-md",
        className,
      )}
      data-slot="card-tools"
      data-state={state}
      {...props}
    >
      {tools === undefined ? (
        <div
          aria-hidden="true"
          className="flex flex-wrap justify-center gap-xs rounded-lg border border-border/60 bg-muted/60 px-sm py-md"
        >
          {defaultIcons.map((Icon, index) => (
            <span
              className={cn(tileClass, waveClass, "text-primary")}
              key={Icon.displayName}
              style={waveStyle(index)}
            >
              <Icon size={18} />
            </span>
          ))}
        </div>
      ) : (
        <ul className="flex flex-wrap items-center gap-s p-s">
          {tools.map((tool, index) => (
            <li className={waveClass} key={tool.label} style={waveStyle(index)}>
              {tool.href ? (
                <a
                  className={cn(
                    tileClass,
                    "group/link focus-visible:outline-2 focus-visible:outline-ring",
                  )}
                  href={tool.href}
                >
                  <span
                    aria-hidden
                    className="flex motion-safe:transition-transform motion-duration-fast [--tool-lift:calc(-1*var(--spacing)*var(--motion-scale,1))] motion-safe:group-focus-visible/link:translate-y-(--tool-lift)"
                  >
                    {tool.icon}
                  </span>
                  <span className="sr-only">{tool.label}</span>
                </a>
              ) : (
                <span aria-label={tool.label} className={tileClass} role="img">
                  <span aria-hidden className="flex">
                    {tool.icon}
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <header className="flex min-w-0 flex-col gap-s">
        <Typography as="h3" className="text-base font-semibold leading-5" variant="inherit">
          {title}
        </Typography>
        {description ? (
          <Typography as="p" className="text-sm leading-5 text-muted-foreground" variant="inherit">
            {description}
          </Typography>
        ) : null}
      </header>
    </article>
  );
}
