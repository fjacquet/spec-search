import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ResultsTable from "./ResultsTable.jsx";

afterEach(() => cleanup());

const row = { id: "1", benchmark: "x", processor: "P1" };

function setup(sortConfig, onSort = () => {}) {
  render(
    <ResultsTable
      data={[row]}
      sortConfig={sortConfig}
      onSort={onSort}
      onToggleSelection={() => {}}
    />,
  );
}

describe("ResultsTable headers", () => {
  it("sets aria-sort only on the sorted column", () => {
    setup({ key: "vendor", direction: "asc" });
    const sorted = document.querySelectorAll("th[aria-sort]");
    expect(sorted).toHaveLength(1);
    expect(sorted[0].getAttribute("aria-sort")).toBe("ascending");
    expect(sorted[0].textContent).toContain("Vendor");
  });

  it("sorts via a keyboard-reachable button", () => {
    const onSort = vi.fn();
    setup({ key: "vendor", direction: "asc" }, onSort);
    fireEvent.click(screen.getByRole("button", { name: /^System/ }));
    expect(onSort).toHaveBeenCalledWith({ key: "system", direction: "asc" });
  });
});

describe("ResultsTable Top badge", () => {
  const renderWith = (topId) =>
    render(
      <ResultsTable
        data={[row]}
        sortConfig={{ key: "peakResult", direction: "desc" }}
        onSort={() => {}}
        onToggleSelection={() => {}}
        topId={topId}
      />,
    );
  it("shows Top badge for topId row", () => {
    renderWith("1");
    expect(screen.getByText("(top result)")).toBeTruthy();
  });
  it("shows no badge when topId is null", () => {
    renderWith(null);
    expect(screen.queryByText("(top result)")).toBeNull();
  });
});
