import { env } from "../../config/env";
import { JuntosSeFazGateway } from "./juntos-se-faz.gateway";
import { LocalMockGateway } from "./local-mock.gateway";
import { PagsmileGateway } from "./pagsmile.gateway";
import type { PaymentGateway } from "./payment-gateway.interface";

export function createGateway(): PaymentGateway {
  const name = env.PAYMENT_GATEWAY.toLowerCase();
  if (name === "local-mock") {
    return new LocalMockGateway();
  }
  if (name === "juntos-se-faz" || name === "juntossefaz") {
    return new JuntosSeFazGateway();
  }
  if (name === "pagsmile") {
    return new PagsmileGateway();
  }
  throw new Error(`Gateway não suportado: ${env.PAYMENT_GATEWAY}`);
}