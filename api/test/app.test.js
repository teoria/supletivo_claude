// Runs with Node's built-in test runner: npm test (no extra packages).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp, validateNewOrder } from "../src/app.js";

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

const send = (method, path, body) =>
  fetch(base + path, {
    method,
    headers: { "content-type": "application/json" },
    body:
      body === undefined
        ? undefined
        : typeof body === "string"
          ? body
          : JSON.stringify(body),
  });

test("health check answers ok", async () => {
  const res = await send("GET", "/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("lists orders and filters by status", async () => {
  const all = await (await send("GET", "/orders")).json();
  assert.equal(all.length, 7);
  const shipped = await (await send("GET", "/orders?status=shipped")).json();
  assert.ok(shipped.length > 0 && shipped.every((o) => o.status === "shipped"));
  assert.equal((await send("GET", "/orders?status=lost")).status, 400);
});

test("gets one order, 404 for an unknown id", async () => {
  assert.equal(
    (await (await send("GET", "/orders/101")).json()).customer,
    "Ana Souza",
  );
  assert.equal((await send("GET", "/orders/999")).status, 404);
});

test("creates, ships and deletes an order", async () => {
  const created = await send("POST", "/orders", {
    customer: "Eva Rocha",
    amount_cents: 1990,
  });
  assert.equal(created.status, 201);
  const order = await created.json();
  assert.equal(order.status, "placed");
  assert.equal(created.headers.get("location"), `/orders/${order.id}`);

  const shipped = await send("PATCH", `/orders/${order.id}`, {
    status: "shipped",
  });
  assert.equal((await shipped.json()).status, "shipped");
  assert.equal(
    (await send("PATCH", `/orders/${order.id}`, { status: "cancelled" }))
      .status,
    409,
  );

  assert.equal((await send("DELETE", `/orders/${order.id}`)).status, 204);
  assert.equal((await send("GET", `/orders/${order.id}`)).status, 404);
});

test("rejects bad input with a readable error", async () => {
  const res = await send("POST", "/orders", {
    customer: "Eva",
    amount_cents: 19.9,
  });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /amount_cents/);
  assert.equal((await send("POST", "/orders", "{not json")).status, 400);
});

test("validateNewOrder", () => {
  assert.equal(validateNewOrder({ customer: "Ana", amount_cents: 100 }), null);
  assert.ok(validateNewOrder({ customer: "", amount_cents: 100 }));
  assert.ok(validateNewOrder({ customer: "Ana", amount_cents: -5 }));
});
