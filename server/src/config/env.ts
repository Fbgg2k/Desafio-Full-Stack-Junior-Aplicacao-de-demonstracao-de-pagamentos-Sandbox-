import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default("127.0.0.1"),
  NODE_ENV: z.string().default("development"),
  DATABASE_URL: z.string().default("file:./dev.db"),
  PAYMENT_GATEWAY: z.string().default("local-mock"),
  JUNTOS_SE_FAZ_BASE_URL: z.string().url().default("https://www.juntosefaz.com.br/gateway/api/v1"),
  JUNTOS_SE_FAZ_TOKEN: z.string().default(""),
  PAGSMILE_BASE_URL: z.string().url().default("https://gateway-test.pagsmile.com"),
  PAGSMILE_APP_ID: z.string().default(""),
  PAGSMILE_SECURITY_KEY: z.string().default(""),
  PAGSMILE_NOTIFY_URL: z.string().default("http://localhost:3001/api/webhooks/pagsmile"),
});

export const env = envSchema.parse(process.env);