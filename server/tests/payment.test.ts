import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

const { createPaymentMock, getPaymentMock } = vi.hoisted(() => ({
  createPaymentMock: vi.fn(),
  getPaymentMock: vi.fn(),
}));

vi.mock("../src/services/gateways/gateway.factory", () => ({
  createGateway: () => ({
    name: "pagsmile",
    createPayment: createPaymentMock,
    getPayment: getPaymentMock,
  }),
}));

describe("PayFlow API", () => {
  const app = createApp();

  beforeEach(() => {
    createPaymentMock.mockReset();
    getPaymentMock.mockReset();
    createPaymentMock.mockResolvedValue({
      gatewayPaymentId: "gw_123",
      status: "PENDING",
      simulated: true,
      raw: { code: "10000", trade_no: "gw_123", trade_status: "PROCESSING" },
    });
    getPaymentMock.mockResolvedValue({
      gatewayPaymentId: "gw_123",
      status: "APPROVED",
      simulated: true,
      raw: { code: "10000", trade_no: "gw_123", trade_status: "SUCCESS" },
    });
  });

  it("health check", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("rejects empty payload", async () => {
    const res = await request(app).post("/api/payments").send({});
    expect(res.status).toBe(400);
    expect(createPaymentMock).not.toHaveBeenCalled();
  });

  it("rejects missing customerName", async () => {
    const res = await request(app).post("/api/payments").send({
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 49.9,
      method: "pix",
    });
    expect(res.status).toBe(400);
  });

  it("rejects invalid email", async () => {
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente",
      customerEmail: "invalido",
      description: "Pedido demo",
      amount: 49.9,
      method: "pix",
    });
    expect(res.status).toBe(400);
  });

  it("rejects zero amount", async () => {
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 0,
      method: "pix",
    });
    expect(res.status).toBe(400);
  });

  it("rejects negative amount", async () => {
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: -10,
      method: "pix",
    });
    expect(res.status).toBe(400);
  });

  it("rejects invalid method", async () => {
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 49.9,
      method: "bitcoin",
    });
    expect(res.status).toBe(400);
  });

  it("rejects too short description", async () => {
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente",
      customerEmail: "cliente@example.com",
      description: "ab",
      amount: 49.9,
      method: "pix",
    });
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
    expect(res.body.simulated).toBe(true);
    expect(createPaymentMock).toHaveBeenCalledTimes(1);
  });

  it("lists payments including created one", async () => {
    await request(app).post("/api/payments").send({
      customerName: "Cliente Teste",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 49.9,
      method: "pix",
    });
    const res = await request(app).get("/api/payments");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("returns 404 for unknown payment", async () => {
    const res = await request(app).get("/api/payments/nao-existe");
    expect(res.status).toBe(404);
  });

  it("refreshes payment status", async () => {
    const created = await request(app).post("/api/payments").send({
      customerName: "Cliente Teste",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 49.9,
      method: "pix",
    });
    const id = created.body.id;
    const res = await request(app).post(`/api/payments/${id}/refresh`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("APPROVED");
    expect(getPaymentMock).toHaveBeenCalled();
  });

  it("refresh returns 404 for unknown payment", async () => {
    const res = await request(app).post("/api/payments/nao-existe/refresh");
    expect(res.status).toBe(404);
  });

  it("handles gateway failure gracefully", async () => {
    createPaymentMock.mockRejectedValueOnce(new Error("Gateway error (503): indisponível"));
    const res = await request(app).post("/api/payments").send({
      customerName: "Cliente Teste",
      customerEmail: "cliente@example.com",
      description: "Pedido demo",
      amount: 49.9,
      method: "pix",
    });
    expect(res.status).toBe(502);
    expect(res.body.error).toContain("indisponível");
  });
});