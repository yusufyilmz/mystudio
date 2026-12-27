// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Timeline } from "./Timeline";
import { TimelineBody, TimelineHeader, TimelineItem } from "./TimelineItem";

afterEach(cleanup);

describe("Timeline", () => {
  it("renders an ordered list of events in the order given", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem current>
          <TimelineHeader>Today</TimelineHeader>
          <TimelineBody>Your next chapter begins here.</TimelineBody>
        </TimelineItem>
        <TimelineItem>
          <TimelineHeader>2024</TimelineHeader>
          <TimelineBody>A fictional milestone.</TimelineBody>
        </TimelineItem>
      </Timeline>,
    );

    expect(container.querySelector("ol")).not.toBeNull();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]?.textContent).toContain("Today");
    expect(items[1]?.textContent).toContain("2024");
  });

  it("staggers only the event bodies and supports combined motion or no motion", () => {
    const events = [
      <TimelineItem key="a">One</TimelineItem>,
      <TimelineItem key="b">Two</TimelineItem>,
    ];
    const { container, rerender } = render(<Timeline>{events}</Timeline>);
    const bodies = container.querySelectorAll<HTMLElement>('ol > li [data-reveal="rise"]');
    expect(bodies).toHaveLength(2);
    expect(bodies[1]?.style.getPropertyValue("--stagger-index")).toBe("1");
    expect(container.querySelector("li > span")?.closest("[data-reveal]")).toBeNull();
    rerender(<Timeline scrollVariant={["sweep", "parallax"]}>{events}</Timeline>);
    expect(container.querySelectorAll('[data-reveal="sweep"] [data-parallax]')).toHaveLength(2);
    rerender(<Timeline scrollVariant={false}>{events}</Timeline>);
    expect(container.querySelector("[data-reveal],[data-parallax],[hidden]")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("preserves custom list items without inserting wrappers", () => {
    const { container } = render(
      <Timeline>
        <li>Custom</li>
      </Timeline>,
    );
    expect(container.querySelector("ol > li")).toBe(screen.getByText("Custom"));
    expect(container.querySelector("[data-reveal]")).toBeNull();
  });

  it("hides the marker from assistive technology", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem>
          <TimelineHeader>Milestone</TimelineHeader>
        </TimelineItem>
      </Timeline>,
    );

    expect(container.querySelector('span[aria-hidden="true"]')).not.toBeNull();
  });
});
