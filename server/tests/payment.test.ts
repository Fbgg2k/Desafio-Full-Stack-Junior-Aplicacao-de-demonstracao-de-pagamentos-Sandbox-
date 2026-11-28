import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

vi.mock("../src/services/gateways/gateway.factory", () => ({
  createGateway: () => ({
    name: "juntos-se-faz",
    createPayment: vi.fn(async () => ({
      gatewayPaymentId: "gw_123",
      status: "PENDING",
      simulated: true,
      raw: { id: "gw_123", status: "pending", simulated: true },
    })),
    getPayment: vi.fn(async () => ({
      gatewayPaymentId: "gw_123",
      status: "APPROVED",
      simulated: true,
      raw: { id: "gw_123", status: "approved", simulated: true },
    })),
  }),
}));

describe("PayFlow API", () => {
  const app = createApp();

  it("health check", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("rejects invalid payload", async () => {
    const res = await request(app).post("/api/payments").send({ amount: 0 });
    expect(res.status).toBe(400);
  });

  it("creates a payment", async () => {
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente Teste",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 49.9,
      method: "pix",
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe("PENDING");
    expect(res.body.gatewayPaymentId).toBe("gw_123");
  });

  it("lists payments", async () => {
    const res = await request(app).get("/api/payments");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("returns 404 for unknown payment", async () => {
    const res = await request(app).get("/api/payments/nao-existe");
    expect(res.status).toBe(404);
  });
});