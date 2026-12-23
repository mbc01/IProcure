import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "./app-shell";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("AppShell", () => {
  it("renders the IProcure identity, primary navigation, and supplied content", () => {
    render(<AppShell><p>Workspace content</p></AppShell>);

    expect(screen.getByText("IProcure")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Organisation" })).toHaveAttribute("href", "/organisations");
    expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
    expect(screen.getByText("Workspace content")).toBeInTheDocument();
  });
});
