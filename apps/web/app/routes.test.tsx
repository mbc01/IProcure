import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import Home from "./page";
import Organisations from "./organisations/page";
import Settings from "./settings/page";

vi.mock("next-auth/next", () => ({ getServerSession: vi.fn().mockResolvedValue({ user: { name: "test" } }) }));

describe("placeholder routes", () => {
  it("labels the dashboard as an intentional placeholder", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "Welcome to IProcure" })).toBeInTheDocument();
    expect(screen.getByText(/intentionally a placeholder/i)).toBeInTheDocument();
  });

  it("renders safe organisation and authenticated settings placeholders", async () => {
    const { rerender } = render(<Organisations />);
    expect(screen.getByRole("heading", { name: "Organisation setup" })).toBeInTheDocument();
    rerender(await Settings());
    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
  });
});
