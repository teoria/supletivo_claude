import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 3000);

const server = createApp().listen(port, () => {
  console.log(`orders-api listening on http://localhost:${port}`);
});

// Docker sends SIGTERM on `docker compose down`; close cleanly instead of waiting 10 s.
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
