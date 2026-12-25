import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/BookingForm";
import type { Booking } from "@/lib/types";
import { pi } from "./fixtures";

const existing: Booking = {
  id: 1, resourceId: 1, resourceName: "Digital oscilloscope", resourceKind: "oscilloscope", userId: 1, userName: "Student One",
  quantity: 1, status: "pending", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z",
};

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  client.setQueryData(["resources"], [pi]);
  client.setQueryData(["bookings", "mine"], [existing]);
  render(<QueryClientProvider client={client}><BookingForm resources={[pi]} /></QueryClientProvider>);
  return { user: userEvent.setup(), loans: () => client.getQueryData<Booking[]>(["bookings", "mine"]) };
}

describe("BookingForm", () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it("shows validation messages for empty input and sends nothing", async () => {
    const { user } = setup();
    await user.clear(screen.getByLabelText("Units"));
    await user.click(screen.getByRole("button", { name: "Request loan" }));
    expect(screen.getByText("Choose a piece of equipment.")).toBeInTheDocument();
    expect(screen.getByText("Enter how many units you need.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("adds the loan at once, then rolls back and shows the API message on 409", async () => {
    const message = "Not enough units left: you asked for 3, but 2 of 3 are available.";
    let answer!: (r: unknown) => void;
    fetchMock.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { user, loans } = setup();

    await user.selectOptions(screen.getByLabelText("Equipment"), "4");
    await user.clear(screen.getByLabelText("Units"));
    await user.type(screen.getByLabelText("Units"), "3");
    await user.click(screen.getByRole("button", { name: "Request loan" }));

    // The API has not answered yet, but the loan is already in the list.
    await waitFor(() => expect(loans()).toHaveLength(2));
    expect(loans()?.[0]).toMatchObject({ resourceName: "Raspberry Pi 4", quantity: 3, status: "pending" });

    answer({ ok: false, status: 409, json: async () => ({ error: { message } }) });
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(loans()).toEqual([existing]);
  });
});
