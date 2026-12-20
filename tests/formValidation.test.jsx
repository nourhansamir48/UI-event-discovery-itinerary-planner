import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ItineraryFormPage from "../frontend/src/pages/ItineraryFormPage.jsx";
import { createItineraryItem } from "../frontend/src/data/storage.js";

vi.mock("../frontend/src/data/storage.js", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    fetchItinerary: vi.fn().mockResolvedValue([]),
    createItineraryItem: vi.fn(),
  };
});

function renderForm() {
  return render(
    <MemoryRouter initialEntries={["/itinerary/add"]}>
      <ItineraryFormPage />
    </MemoryRouter>,
  );
}

describe("Itinerary form validation", () => {
  it("rejects submission when required fields are empty", async () => {
    const user = userEvent.setup();

    renderForm();

    await user.click(
      await screen.findByRole("button", {
        name: /save to itinerary/i,
      }),
    );

    expect(screen.getByText("Please select an event.")).toBeInTheDocument();

    expect(screen.getByText("Please choose a date.")).toBeInTheDocument();

    expect(screen.getByText("Please choose a start time.")).toBeInTheDocument();

    expect(screen.getByText("Please choose an end time.")).toBeInTheDocument();

    expect(createItineraryItem).not.toHaveBeenCalled();
  });

  it("rejects an end time earlier than the start time", async () => {
    const user = userEvent.setup();

    renderForm();

    const submitButton = await screen.findByRole("button", {
      name: /save to itinerary/i,
    });

    await user.selectOptions(
      screen.getByRole("combobox", { name: /^event/i }),
      "summer-music-festival",
    );

    fireEvent.change(screen.getByLabelText(/^date/i), {
      target: { value: "2099-01-01" },
    });

    fireEvent.change(screen.getByLabelText(/^start time/i), {
      target: { value: "19:00" },
    });

    fireEvent.change(screen.getByLabelText(/^end time/i), {
      target: { value: "16:00" },
    });

    await user.click(submitButton);

    expect(
      screen.getByText("End time must be after the start time."),
    ).toBeInTheDocument();

    expect(createItineraryItem).not.toHaveBeenCalled();
  });
});
