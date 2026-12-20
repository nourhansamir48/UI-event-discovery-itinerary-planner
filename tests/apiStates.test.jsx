import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ExplorePage from "../frontend/src/pages/ExplorePage.jsx";
import { getEvents } from "../frontend/src/services/eventsAdapter.js";
import { events } from "../frontend/src/data/gatherData.js";

vi.mock("../frontend/src/services/eventsAdapter.js", () => ({
  getEvents: vi.fn(),
}));

const emptyResult = {
  events: [],
  total: 0,
  page: 1,
  pageSize: 4,
  totalPages: 1,
};

function renderExplore() {
  return render(
    <MemoryRouter initialEntries={["/explore"]}>
      <ExplorePage />
    </MemoryRouter>
  );
}

describe("Explore mocked API states", () => {
  beforeEach(() => {
    getEvents.mockReset();
  });

  it("displays loading and then successfully fetched events", async () => {
    let resolveRequest;

    const pendingRequest = new Promise((resolve) => {
      resolveRequest = resolve;
    });

    getEvents.mockReturnValueOnce(pendingRequest);

    renderExplore();

    expect(
      screen.getByText("Loading events...")
    ).toBeInTheDocument();

    await act(async () => {
      resolveRequest({
        events: [events[0]],
        total: 1,
        page: 1,
        pageSize: 4,
        totalPages: 1,
      });
    });

    expect(
      await screen.findByRole("link", {
        name: events[0].title,
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Loading events...")
    ).not.toBeInTheDocument();
  });

  it("displays an error and successfully retries the request", async () => {
    const user = userEvent.setup();

    vi.spyOn(console, "error").mockImplementation(() => {});

    getEvents
      .mockRejectedValueOnce(new Error("Network unavailable"))
      .mockResolvedValueOnce(emptyResult);

    renderExplore();

    const errorMessage = await screen.findByRole("alert");

    expect(errorMessage).toHaveTextContent(
      "Could not load events."
    );

    expect(errorMessage).toHaveTextContent(
      "Network unavailable"
    );

    await user.click(
      screen.getByRole("button", { name: "Retry" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "No events found",
      })
    ).toBeInTheDocument();

    expect(getEvents).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("displays the empty state when no events are returned", async () => {
    getEvents.mockResolvedValueOnce(emptyResult);

    renderExplore();

    expect(
      await screen.findByRole("heading", {
        name: "No events found",
      })
    ).toBeInTheDocument();

    expect(screen.getByText("0 events found")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
