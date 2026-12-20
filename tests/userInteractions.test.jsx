import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDialog from "../frontend/src/components/ConfirmDialog.jsx";

describe("Confirmation dialog interactions", () => {
  it("calls the confirmation handler when Delete is clicked", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete event"
        message="Are you sure?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Delete" })
    );

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("allows cancellation using the Cancel button and Escape key", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete event"
        message="Are you sure?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Cancel" })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.keyboard("{Escape}");

    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("prevents repeated interactions while processing", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete event"
        message="Are you sure?"
        isLoading={true}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    const deleteButton = screen.getByRole("button", {
      name: /deleting/i,
    });

    const cancelButton = screen.getByRole("button", {
      name: "Cancel",
    });

    expect(deleteButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();

    await user.click(deleteButton);
    await user.keyboard("{Escape}");

    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });
});
