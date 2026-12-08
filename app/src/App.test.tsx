import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { DOCS_URL } from "./links";

describe("App shell", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the shell around the window", () => {
    render(<App />);
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByTestId("mochi-window")).toBeInTheDocument();
    expect(screen.getByText(/Bản demo giao diện/)).toBeInTheDocument();
  });

  it("links to the documentation site", () => {
    render(<App />);
    expect(screen.getByRole("link", { name: /Tài liệu/ })).toHaveAttribute("href", DOCS_URL);
  });

  it("talks from the shell", () => {
    render(<App />);
    const button = screen.getByRole("button", { name: "Bấm để nói" });
    fireEvent.pointerDown(button);
    fireEvent.pointerUp(button);
    expect(screen.getByText("Đang nghe…")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByText("Đang nói")).toBeInTheDocument();
  });

  it("stays Vietnamese with no language switcher", () => {
    render(<App />);
    expect(document.documentElement.lang).toBe("vi");

    fireEvent.click(screen.getByRole("button", { name: "Cài đặt" }));
    expect(screen.getByText("Tiếng Việt")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "English" })).toBeNull();
    expect(screen.queryByText("简体中文")).toBeNull();
  });
});
