// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { ToastProvider } from "./ToastProvider";
import { useToast } from "./toast-context";

function Probe() {
  const { close, toast: notification, showWarning } = useToast();
  return (
    <>
      <output>
        {notification.open ? `${notification.severity}:${notification.message}` : "closed"}
      </output>
      <button onClick={() => showWarning("Check the form")} type="button">
        show
      </button>
      <button onClick={close} type="button">
        close
      </button>
    </>
  );
}

describe("ToastProvider", () => {
  afterEach(cleanup);

  it("shows one dismissible toast in the document body by default", () => {
    const { result } = renderHook(useToast, { wrapper: ToastProvider });
    act(() => result.current.showSuccess("Saved"));
    const toast = screen.getByRole("status");
    expect(toast.textContent).toContain("Saved");
    expect(toast.closest('[data-slot="notification-viewport"]')?.parentElement).toBe(document.body);
    act(() => screen.getByRole("button", { name: "Dismiss" }).click());
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("keeps actions available without the default viewport", () => {
    render(
      <ToastProvider viewport={false}>
        <Probe />
      </ToastProvider>,
    );
    expect(screen.getByRole("status").textContent).toBe("closed");
    act(() => screen.getByText("show").click());
    expect(screen.getByRole("status").textContent).toBe("warning:Check the form");
    act(() => screen.getByText("close").click());
    expect(screen.getByRole("status").textContent).toBe("closed");
  });

  it("carries the provider's theme scope to the document viewport", () => {
    render(
      <ThemeScopeProvider appearance={{ shadow: "none" }} mode="light" theme="paper">
        <ToastProvider>
          <Probe />
        </ToastProvider>
      </ThemeScopeProvider>,
    );
    act(() => screen.getByText("show").click());
    const viewport = document.body.querySelector('[data-slot="notification-viewport"]');
    expect(viewport?.parentElement).toBe(document.body);
    expect(viewport?.getAttribute("data-mode")).toBe("light");
    expect(viewport?.getAttribute("data-theme")).toBe("paper");
    expect(viewport?.getAttribute("data-shadow")).toBe("none");
  });

  it("keeps the actions stable while the notification changes", () => {
    const { result } = renderHook(useToast, { wrapper: ToastProvider });
    const { close, showError, showInfo, showSuccess, showWarning } = result.current;
    act(() => showError("Request failed"));
    expect(result.current.toast.open).toBe(true);
    expect(result.current).toMatchObject({ close, showError, showInfo, showSuccess, showWarning });
  });
});
