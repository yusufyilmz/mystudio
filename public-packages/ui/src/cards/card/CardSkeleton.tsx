import { Skeleton } from "../../feedback/skeleton";
import { UiText } from "../../layout/locale";
import type { CardSlotProps } from "./types";

/** Match Card's single-line text slots. Custom content uses one flexible block. */
export function CardSkeleton({
  asChild,
  children,
  description,
  layout,
  loadingHeading,
  loadingLabel,
  showBody,
  showDescription,
  title,
}: CardSlotProps) {
  // A busy ancestor can delay the heading's live announcement.
  if (loadingHeading) {
    return (
      <>
        <div aria-busy="true" className="grid w-full max-w-40 gap-xs">
          <Skeleton className="w-full bg-current/15" />
          <Skeleton className="w-2/3 bg-current/10" />
        </div>
        {loadingHeading}
      </>
    );
  }
  const block = asChild || (layout === "custom" && showBody);
  const hasDescription = !asChild && showDescription && !!description;
  const hasBody = showBody && children != null;
  const empty = !title && !hasDescription && !hasBody;
  const hasTitle = !asChild && (!!title || (empty && !block));
  return (
    <>
      <span className="sr-only" role="status">
        {loadingLabel ?? <UiText english="Loading" group="card" message="loading" />}
      </span>
      {(hasTitle || hasDescription) && (
        <div className="flex flex-col gap-xs">
          {hasTitle && <Skeleton className="my-0.5 h-4 w-2/5 bg-current/15" />}
          {hasDescription && <Skeleton className="my-1 w-3/5 bg-current/10" />}
        </div>
      )}
      {block ? (
        <Skeleton className="w-full flex-1 basis-22 bg-current/10" shape="block" />
      ) : (
        showBody && (empty || hasBody) && <Skeleton className="my-1 w-4/5 bg-current/10" />
      )}
    </>
  );
}
