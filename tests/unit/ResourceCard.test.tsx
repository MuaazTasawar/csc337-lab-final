import { render, screen } from "@testing-library/react";
import { ResourceCard } from "@/components/ResourceCard";
import { pi } from "./fixtures";

describe("ResourceCard", () => {
  it("shows how many units are available and links to the item", () => {
    render(<ResourceCard resource={pi} />);
    expect(screen.getByText("2 of 3 available")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Raspberry Pi 4" })).toHaveAttribute("href", "/resources/4");
  });

  it("says so when every unit is out", () => {
    render(<ResourceCard resource={{ ...pi, availableQuantity: 0 }} />);
    expect(screen.getByText("All units are out on loan")).toBeInTheDocument();
  });
});
