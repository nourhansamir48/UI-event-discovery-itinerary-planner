import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

describe("Testing environment", () => {
  it("renders React components correctly", () => {
    render(<button>Explore events</button>);

    expect(
      screen.getByRole("button", {
        name: "Explore events",
      }),
    ).toBeInTheDocument();
  });

  it("handles user interactions correctly", async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<button onClick={handleClick}>Save event</button>);

    await user.click(
      screen.getByRole("button", {
        name: "Save event",
      }),
    );

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
