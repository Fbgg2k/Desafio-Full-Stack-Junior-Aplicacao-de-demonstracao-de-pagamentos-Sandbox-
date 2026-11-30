import { createApp } from "./app";
import { env } from "./config/env";

const app = createApp();
const port = env.PORT;

app.listen(port, env.HOST, () => {
  console.log(`PayFlow API rodando na porta ${port}`);
});