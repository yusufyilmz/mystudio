import { ArrowUpRight } from "lucide-react";

import { DecorativeIcon } from "../../icons/DecorativeIcon";
import { linkUnderline } from "../../styles/accent-line";
import { cn } from "../../styles/cn";
import { externalDestination } from "./destination";
import { RouterLink } from "./RouterLink";
import type { LinkProps, LinkVariant } from "./types";

const linkVariants = {
  default: "text-primary hover:text-foreground",
  muted: "text-muted-foreground hover:text-foreground",
  plain: "bg-size-[0%_2px] text-foreground hover:bg-size-[100%_2px] hover:text-primary",
} satisfies Record<LinkVariant, string>;

/** Match the surrounding text size and use Next.js navigation for local routes. */
export function Link({
  children,
  className,
  download,
  href,
  icon,
  prefetch,
  rel,
  replace,
  scroll,
  showExternalIcon,
  target,
  variant = "default",
  ...props
}: LinkProps) {
  const destination = href.trim();
  const external = externalDestination.test(destination);
  const linkProps = {
    ...props,
    className: cn(
      linkUnderline,
      "rounded-xs box-decoration-clone outline-none transition-colors motion-duration-fast motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      linkVariants[variant],
      className,
    ),
    "data-slot": "link",
    download,
    href: destination,
    rel,
    target,
  };
  const content = (
    <>
      {icon ? (
        <DecorativeIcon
          className="me-[0.35em] inline-block size-[1.1em] align-[-0.2em]"
          icon={icon}
        />
      ) : null}
      {children}
      {external && showExternalIcon ? (
        <ArrowUpRight
          aria-hidden="true"
          className="ms-[0.2em] inline-block size-[0.9em] align-[-0.1em]"
        />
      ) : null}
    </>
  );

  return (
    <RouterLink {...linkProps} prefetch={prefetch} replace={replace} scroll={scroll}>
      {content}
    </RouterLink>
  );
}
