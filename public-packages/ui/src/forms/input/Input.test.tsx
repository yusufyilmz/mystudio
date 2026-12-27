// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Input } from "./Input";

describe("Input", () => {
  afterEach(cleanup);

  it("uses the field boundary for single and multiline controls and keeps caller overrides", () => {
    const { rerender } = render(<Input aria-label="Name" />);
    const hasFieldBorder = () => screen.getByRole("textbox").classList.contains("border-input");
    expect(hasFieldBorder()).toBe(true);
    rerender(<Input aria-label="Notes" textarea />);
    expect(hasFieldBorder()).toBe(true);
    rerender(<Input aria-label="Name" className="border-primary" />);
    expect(hasFieldBorder()).toBe(false);
    expect(screen.getByRole("textbox").classList.contains("border-primary")).toBe(true);
  });

  it("renders a native input that reports changes", () => {
    const onChange = vi.fn();
    render(<Input aria-label="Project name" onChange={onChange} />);
    const field = screen.getByRole("textbox", { name: "Project name" });
    fireEvent.change(field, { target: { value: "DevHub" } });
    expect(onChange).toHaveBeenCalledOnce();
    expect((field as HTMLInputElement).value).toBe("DevHub");
  });

  it("renders a native textarea with the requested rows and reports multiline changes", () => {
    const onChange = vi.fn();
    render(
      <Input
        aria-label="Project description"
        onChange={(event) => onChange(event.currentTarget.value)}
        rows={3}
        textarea
      />,
    );
    const field = screen.getByRole("textbox", { name: "Project description" });
    expect(field).toBeInstanceOf(HTMLTextAreaElement);
    expect(field.getAttribute("rows")).toBe("3");
    fireEvent.change(field, { target: { value: "First line\nSecond line" } });
    expect(onChange).toHaveBeenCalledWith("First line\nSecond line");
  });

  it("marks invalid fields for assistive technology and the destructive border", () => {
    render(<Input aria-invalid aria-label="Project name" />);
    const field = screen.getByRole("textbox", { name: "Project name" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.classList.contains("border-destructive")).toBe(true);
  });

  it("is not editable when disabled", () => {
    render(<Input aria-label="Project name" disabled />);
    expect(screen.getByRole("textbox", { name: "Project name" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("sets the large and comfortable variants through data attributes and height", () => {
    render(<Input aria-label="Portfolio name" density="comfortable" size="lg" />);
    const field = screen.getByRole("textbox", { name: "Portfolio name" });
    expect(field.getAttribute("data-size")).toBe("lg");
    expect(field.getAttribute("data-density")).toBe("comfortable");
    expect(field.className).toContain("h-[59px]");
  });

  it("uses the 44px field for comfortable density with the default size", () => {
    render(<Input aria-label="Project name" density="comfortable" />);
    const field = screen.getByRole("textbox", { name: "Project name" });
    expect(field.getAttribute("data-density")).toBe("comfortable");
    expect(field.classList.contains("h-11")).toBe(true);
  });

  it("drops the field styling when unstyled", () => {
    render(<Input aria-label="Plain" className="custom" unstyled />);
    const field = screen.getByRole("textbox", { name: "Plain" });
    expect(field.className).toBe("custom");
  });

  it("links the visible label to the input", () => {
    render(<Input label="Project name" />);
    expect(screen.getByRole("textbox", { name: "Project name" })).toBeTruthy();
  });

  it("describes the input with the helper text", () => {
    render(<Input helperText="Choose a unique project name." label="Project name" />);
    const field = screen.getByRole("textbox", { name: "Project name" });
    const description = document.getElementById(field.getAttribute("aria-describedby") ?? "");
    expect(description?.textContent).toBe("Choose a unique project name.");
    expect(field.getAttribute("aria-invalid")).toBeNull();
  });

  it("keeps the form's description when local feedback appears or clears", () => {
    const props = { "aria-describedby": "form-issue", id: "handle", label: "Site handle" };
    const { rerender } = render(<Input {...props} />);
    const field = screen.getByRole("textbox", { name: "Site handle" });
    expect(field.getAttribute("aria-describedby")).toBe("form-issue");
    rerender(<Input {...props} error="Already in use." />);
    expect(field.getAttribute("aria-describedby")).toBe("form-issue handle-message");
    rerender(<Input {...props} />);
    expect(field.getAttribute("aria-describedby")).toBe("form-issue");
  });

  it("shows an error immediately as an alert and replaces the helper text", () => {
    render(
      <Input
        error="Project name is already in use."
        helperText="Choose a unique project name."
        label="Project name"
      />,
    );
    const field = screen.getByRole("textbox", { name: "Project name" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Project name is already in use.");
    expect(screen.queryByText("Choose a unique project name.")).toBeNull();
    expect(field.getAttribute("aria-describedby")).toBe(alert.id);
  });

  it("passes required to the control and the label marker", () => {
    render(<Input label="Project name" required />);
    expect(screen.getByRole("textbox", { name: "Project name" }).hasAttribute("required")).toBe(
      true,
    );
    expect(document.querySelector("[data-slot='label-required']")?.textContent).toBe("*");
  });

  it("keeps a multiline field linked, sized and editable when errors change", () => {
    const props = {
      containerClassName: "container-test",
      helperClassName: "helper-test",
      helperText: "Notes for the reader",
      label: "Notes",
      labelClassName: "label-test",
      size: "lg",
      textarea: true,
    } as const;
    const { rerender } = render(<Input {...props} />);
    const field = screen.getByRole("textbox", { name: "Notes" });
    expect(field).toBeInstanceOf(HTMLTextAreaElement);
    expect(field.parentElement?.className).toContain("container-test");
    expect(screen.getByText("Notes").className).toContain("label-test");
    expect(field.getAttribute("data-size")).toBe("lg");
    expect(field.classList.contains("field-sizing-content")).toBe(true);
    fireEvent.change(field, { target: { value: "Hello" } });
    rerender(<Input {...props} error="Please add another line." />);
    expect(screen.getByRole("alert").className).toContain("helper-test");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByDisplayValue("Hello")).toBe(field);
    rerender(<Input {...props} disabled />);
    expect(field.hasAttribute("disabled")).toBe(true);
    expect(field.getAttribute("aria-describedby")).toBe(screen.getByText(props.helperText).id);
  });

  it("keeps a bare input unwrapped and describes a zero value", () => {
    const { container, rerender } = render(<Input aria-label="Count" />);
    expect(container.firstElementChild).toBe(screen.getByRole("textbox"));
    rerender(<Input aria-label="Count" helperText={0} />);
    expect(screen.getByRole("textbox").getAttribute("aria-describedby")).toBe(
      screen.getByText("0").id,
    );
  });

  it("preserves focus and typed text when an external label is used and validation changes", () => {
    const { rerender } = render(<Input aria-label="Slug" />);
    const field = screen.getByRole("textbox");
    field.focus();
    fireEvent.change(field, { target: { value: "news" } });
    rerender(<Input aria-label="Slug" error="Already taken" />);
    expect(document.activeElement).toBe(field);
    expect(screen.getByDisplayValue("news")).toBe(field);
    rerender(<Input aria-label="Slug" />);
    expect(document.activeElement).toBe(field);
  });
});
