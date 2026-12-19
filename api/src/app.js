// The Express app, separate from server.js so the tests can start it on a random port.
import express from "express";
import { createStore, STATUSES } from "./store.js";

// Returns an error message, or null when the body is a valid new order.
export function validateNewOrder(body) {
  if (!body || typeof body !== "object") return "Send a JSON body.";
  const { customer, amount_cents } = body;
  if (typeof customer !== "string" || customer.trim() === "")
    return "customer is required.";
  if (!Number.isInteger(amount_cents) || amount_cents <= 0) {
    return "amount_cents must be a positive integer (the amount in cents).";
  }
  return null;
}

export function createApp(store = createStore()) {
  const app = express();
  app.use(express.json());

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // GET /orders?status=shipped
  app.get("/orders", (req, res) => {
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ error: `status must be one of: ${STATUSES.join(", ")}` });
    }
    res.json(store.list({ status }));
  });

  app.get("/orders/:id", (req, res) => {
    const order = store.get(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Order not found." });
    res.json(order);
  });

  app.post("/orders", (req, res) => {
    const error = validateNewOrder(req.body);
    if (error) return res.status(400).json({ error });
    const order = store.create({
      customer: req.body.customer.trim(),
      amount_cents: req.body.amount_cents,
    });
    res.status(201).location(`/orders/${order.id}`).json(order);
  });

  // Only the status can change: placed -> shipped or cancelled.
  app.patch("/orders/:id", (req, res) => {
    const order = store.get(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Order not found." });
    const { status } = req.body ?? {};
    if (!STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ error: `status must be one of: ${STATUSES.join(", ")}` });
    }
    if (order.status !== "placed" && status !== order.status) {
      return res
        .status(409)
        .json({ error: `A ${order.status} order can't change status.` });
    }
    res.json(store.update(order.id, { status }));
  });

  app.delete("/orders/:id", (req, res) => {
    if (!store.remove(Number(req.params.id))) {
      return res.status(404).json({ error: "Order not found." });
    }
    res.status(204).end();
  });

  // Bad JSON and anything else unexpected: answer in JSON, keep details in the log.
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "The body is not valid JSON." });
    }
    console.error(err);
    res.status(500).json({ error: "Internal error." });
  });

  return app;
}
