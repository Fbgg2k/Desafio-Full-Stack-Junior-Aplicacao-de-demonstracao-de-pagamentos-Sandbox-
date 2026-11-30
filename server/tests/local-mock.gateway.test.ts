import { describe, expect, it } from "vitest";
import { LocalMockGateway } from "../src/services/gateways/local-mock.gateway";

describe("LocalMockGateway", () => {
  it("creates and approves simulated payments without external calls", async () => {
    const gateway = new LocalMockGateway();
    const input = {
      customerName: "Cliente de teste",
      customerEmail: "teste@example.com",
      description: "Compra fictícia",
      amountInCents: 4990,
      currency: "BRL",
      method: "pix",
      reference: "teste-local",
    };

    const created = await gateway.createPayment(input);
    const refreshed = await gateway.getPayment(created.gatewayPaymentId);

    expect(created.gatewayPaymentId).toMatch(/^mock_/);
    expect(created.status).toBe("PENDING");
    expect(created.simulated).toBe(true);
    expect(created.raw).toMatchObject({ amount_in_cents: 4990 });
    expect(refreshed.status).toBe("APPROVED");
    expect(refreshed.simulated).toBe(true);
  });
});
