import { render, screen } from "@testing-library/react";
import PaymentStatus from "./PaymentStatus";

describe("PaymentStatus", () => {
  it("renders pending label", () => {
    render(<PaymentStatus status="PENDING" />);
    expect(screen.getByText("Pendente")).toBeInTheDocument();
  });
});