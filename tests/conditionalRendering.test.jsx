import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Toast from "../frontend/src/components/Toast.jsx";

describe("Toast conditional rendering", () => {
  it("does not render when no notification exists", () => {
    const { container } = render(
      <Toast toast={null} onClose={vi.fn()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders a success notification", () => {
    render(
      <Toast
        toast={{
          type: "success",
          message: "Event added successfully.",
        }}
        onClose={vi.fn()}
        duration={0}
      />
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Event added successfully."
    );

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders an accessible error notification", () => {
    render(
      <Toast
        toast={{
          type: "error",
          message: "Unable to save event.",
        }}
        onClose={vi.fn()}
        duration={0}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to save event."
    );
  });
});
