import { PageHeadingLayout } from "./PageHeadingLayout";
import { TypedPageHeading } from "./TypedPageHeading";
import type { PageHeadingProps } from "./types";

/** Introduce a page with responsive copy, breadcrumbs and actions. */
export function PageHeading({ heading, phrases, phraseLabels, ...props }: PageHeadingProps) {
  if (heading && phrases?.length) {
    return (
      <TypedPageHeading
        {...props}
        heading={heading}
        phraseLabels={phraseLabels}
        phrases={phrases}
      />
    );
  }
  return <PageHeadingLayout {...props} heading={heading} />;
}
