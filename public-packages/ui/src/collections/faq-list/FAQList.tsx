import { RevealCard } from "../../cards/reveal-card";
import { cn } from "../../styles/cn";
import type { FAQListProps } from "./types";

/** A list of independently expandable answers. The page supplies its own heading. */
export function FAQList({ className, items }: FAQListProps) {
  return (
    <div className={cn("grid min-w-0 content-start gap-sm", className)} data-slot="faq-list">
      {items.map(({ id, question, answer }) => (
        <RevealCard
          className="[&_h3]:text-sm **:data-reveal-toggle:border-0 **:data-reveal-toggle:shadow-none"
          details={typeof answer === "string" ? <p>{answer}</p> : answer}
          heading={question}
          interaction="lift"
          key={id ?? question}
          mode="rich"
          toggleLabel={question}
        />
      ))}
    </div>
  );
}
