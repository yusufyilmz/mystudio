// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ChatBubble } from "./ChatBubble";

describe("ChatBubble", () => {
  afterEach(cleanup);

  it("renders the message text with the received variant by default", () => {
    render(<ChatBubble>Your message goes here.</ChatBubble>);
    const bubble = screen.getByText("Your message goes here.");
    expect(bubble.getAttribute("data-variant")).toBe("received");
    expect(bubble.getAttribute("data-size")).toBe("md");
    expect(bubble.classList.contains("bg-primary/10")).toBe(true);
  });

  it("uses a stronger brand tint for sent messages and a softer tint for system lines", () => {
    const { rerender } = render(<ChatBubble variant="sent">Sent</ChatBubble>);
    expect(screen.getByText("Sent").classList.contains("bg-primary/20")).toBe(true);
    rerender(<ChatBubble variant="system">Saved</ChatBubble>);
    expect(screen.getByText("Saved").classList.contains("bg-primary/5")).toBe(true);
  });

  it("uses a lighter shadow on sent messages than on received messages", () => {
    const { rerender } = render(<ChatBubble>Received</ChatBubble>);
    expect(screen.getByText("Received").classList.contains("shadow-sm")).toBe(true);
    rerender(<ChatBubble variant="sent">Sent</ChatBubble>);
    expect(screen.getByText("Sent").classList.contains("shadow-xs")).toBe(true);
  });

  it("opts in to arrival motion without remounting during streaming", () => {
    const { rerender } = render(<ChatBubble>History</ChatBubble>);
    expect(screen.getByText("History").hasAttribute("data-arriving")).toBe(false);
    rerender(<ChatBubble arriving>New</ChatBubble>);
    const message = screen.getByText("New");
    expect(message.hasAttribute("data-arriving")).toBe(true);
    rerender(<ChatBubble arriving>New text</ChatBubble>);
    expect(screen.getByText("New text")).toBe(message);
  });

  it("passes size and extra attributes through", () => {
    render(
      <ChatBubble data-testid="bubble" size="lg">
        Larger text
      </ChatBubble>,
    );
    const bubble = screen.getByTestId("bubble");
    expect(bubble.getAttribute("data-size")).toBe("lg");
    expect(bubble.className).toContain("text-lg");
  });

  it("moves the sender and text together only on arrival", () => {
    const { container } = render(
      <ChatBubble arriving sender="Alex" time="10:24">
        Hello
      </ChatBubble>,
    );
    expect(container.firstElementChild?.hasAttribute("data-arriving")).toBe(true);
    expect(screen.getByText("Hello").hasAttribute("data-arriving")).toBe(false);
  });

  it("shows the sender, status, time and message for received messages", () => {
    render(
      <ChatBubble dateTime="2026-12-10T10:24:00Z" sender="Alex" status="online" time="10:24 AM">
        Of course. We can work from your existing experience.
      </ChatBubble>,
    );
    expect(screen.getByText("Alex")).toBeTruthy();
    expect(screen.getByText("online")).toBeTruthy();
    expect(screen.getByText("10:24 AM").tagName).toBe("TIME");
    expect(screen.getByText("AL")).toBeTruthy();
    expect(screen.getByText("Of course. We can work from your existing experience.")).toBeTruthy();
  });

  it("hides the status when showSenderStatus is off", () => {
    render(
      <ChatBubble sender="Alex" showSenderStatus={false} status="online" time="10:24 AM">
        Hello
      </ChatBubble>,
    );
    expect(screen.queryByText("online")).toBeNull();
  });

  it("shows the delivery line only for sent messages", () => {
    const { rerender } = render(
      <ChatBubble delivery="read" sender="You" time="10:25 AM" variant="sent">
        Could you help me polish my summary?
      </ChatBubble>,
    );
    expect(screen.getByText("read")).toBeTruthy();
    expect(screen.queryByText("AL")).toBeNull();
    rerender(
      <ChatBubble delivery="read" sender="Alex" time="10:25 AM">
        Received
      </ChatBubble>,
    );
    expect(screen.queryByText("read")).toBeNull();
  });

  it("keeps attributes on the full message and size on the bubble while streaming", () => {
    const message = (text: string) => (
      <ChatBubble arriving data-testid="message" sender="Alex" size="sm">
        {text}
      </ChatBubble>
    );
    const { rerender } = render(message("Hi"));
    const bubble = screen.getByText("Hi");
    expect(bubble.getAttribute("data-size")).toBe("sm");
    expect(screen.getByTestId("message").contains(screen.getByText("Alex"))).toBe(true);
    expect(screen.getByTestId("message").querySelector("time")).toBeNull();
    rerender(message("Hi there"));
    expect(screen.getByText("Hi there")).toBe(bubble);
  });

  it("can show a time or sent delivery alone and leaves system lines plain", () => {
    const { rerender } = render(<ChatBubble time="10:24">Hello</ChatBubble>);
    expect(screen.getByText("10:24").tagName).toBe("TIME");
    rerender(
      <ChatBubble delivery="read" variant="sent">
        Hi
      </ChatBubble>,
    );
    expect(screen.getByText("read")).toBeTruthy();
    rerender(
      <ChatBubble delivery="read" sender="Alex" variant="system">
        Saved
      </ChatBubble>,
    );
    expect(screen.queryByText("Alex")).toBeNull();
    expect(screen.queryByText("read")).toBeNull();
    expect(screen.getByText("Saved").getAttribute("data-slot")).toBe("chat-bubble");
  });
});
