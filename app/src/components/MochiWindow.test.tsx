import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMochi } from "../hooks/useMochi";
import { translate } from "../i18n";
import type { Locale } from "../machine/types";
import { MochiWindow } from "./MochiWindow";

function Harness({ locale = "vi" as Locale }: { locale?: Locale }) {
  const mochi = useMochi(locale);
  return (
    <MochiWindow
      mochi={mochi}
      t={(key) => translate(locale, key)}
      locale={locale}
      setLocale={() => undefined}
    />
  );
}

const talk = () => {
  const button = screen.getByRole("button", { name: /Bấm để nói|Tap to talk/ });
  fireEvent.pointerDown(button);
  fireEvent.pointerUp(button);
};

describe("MochiWindow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs the conversation from the window controls", () => {
    render(<Harness />);
    expect(screen.getByText("Sẵn sàng")).toBeInTheDocument();

    talk();
    expect(screen.getByText("Đang nghe…")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByText("Đang nói")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dừng hội thoại" }));
    expect(screen.getByText("Sẵn sàng")).toBeInTheDocument();
  });

  it("opens settings and previews a face", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Cài đặt" }));
    expect(screen.getByRole("dialog", { name: "Cài đặt" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Mặt" }));
    fireEvent.click(screen.getByRole("button", { name: "Nháy mắt" }));
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "wink");

    fireEvent.click(screen.getByRole("button", { name: "Tự động" }));
    expect(screen.getByTestId("mochi-face")).toHaveAttribute("data-expression", "idle");
  });

  it("opens the hidden input and ignores blank submissions", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Nhập tin nhắn cho Đào" }));

    const input = screen.getByPlaceholderText("Nhập tin nhắn…");
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText("Sẵn sàng")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "xin chào" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText("Đang suy nghĩ…")).toBeInTheDocument();
  });

  it("speaks English when the locale is English", () => {
    render(<Harness locale="en" />);
    expect(screen.getByRole("button", { name: "Tap to talk" })).toBeInTheDocument();
    talk();
    expect(screen.getByText("Listening…")).toBeInTheDocument();
  });

  it("switches to mini mode and back", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Mini" }));
    expect(screen.getByTestId("mochi-window")).toHaveAttribute("data-mini", "true");
    expect(screen.getByRole("button", { name: "Ghim" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mở lớn" }));
    expect(screen.getByTestId("mochi-window")).toHaveAttribute("data-mini", "false");
  });

  it("asks before closing and can reopen", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Đóng Đào" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    const reopen = screen.getByRole("button", { name: "Mở Đào" });
    fireEvent.click(reopen);
    expect(screen.getByTestId("mochi-window")).toBeInTheDocument();
  });

  it("can be driven from the keyboard", () => {
    render(<Harness />);
    const button = screen.getByRole("button", { name: "Bấm để nói" });

    fireEvent.keyDown(button, { key: "Enter" });
    expect(screen.getByText("Đang nghe…")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "/" });
    expect(screen.getByPlaceholderText("Nhập tin nhắn…")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByPlaceholderText("Nhập tin nhắn…")).toBeNull();
  });
});
