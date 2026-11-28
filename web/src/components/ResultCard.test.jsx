import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ResultCard from "./ResultCard.jsx";

afterEach(() => cleanup());

const row = {
  id: "1",
  benchmark: "x",
  processor: "P1",
  resultUrl: "/r/1.html",
};

describe("ResultCard", () => {
  it("keeps the spec.org link outside the toggle button", () => {
    const { container } = render(<ResultCard row={row} onToggle={() => {}} />);
    expect(container.querySelector("button a")).toBeNull();
    expect(container.querySelector("a")?.getAttribute("href")).toContain(
      "/r/1.html",
    );
  });

  it("toggles selection via the button", () => {
    const onToggle = vi.fn();
    const { container } = render(<ResultCard row={row} onToggle={onToggle} />);
    fireEvent.click(container.querySelector("button"));
    expect(onToggle).toHaveBeenCalledWith(row);
  });
});
