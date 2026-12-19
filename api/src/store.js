// In-memory orders store. Same sample data as the mini-warehouse MCP server.
// Amounts are in cents, like the warehouse.

export const STATUSES = ["placed", "shipped", "cancelled"];

const SEED = [
  {
    id: 101,
    customer: "Ana Souza",
    status: "shipped",
    amount_cents: 12990,
    ordered_at: "2026-12-01",
  },
  {
    id: 102,
    customer: "Bruno Lima",
    status: "placed",
    amount_cents: 4500,
    ordered_at: "2026-12-02",
  },
  {
    id: 103,
    customer: "Ana Souza",
    status: "cancelled",
    amount_cents: 9900,
    ordered_at: "2026-12-03",
  },
  {
    id: 104,
    customer: "Carla Mendes",
    status: "shipped",
    amount_cents: 25000,
    ordered_at: "2026-12-05",
  },
  {
    id: 105,
    customer: "Dan Miller",
    status: "shipped",
    amount_cents: 7800,
    ordered_at: "2026-12-08",
  },
  {
    id: 106,
    customer: "Bruno Lima",
    status: "shipped",
    amount_cents: 15200,
    ordered_at: "2026-12-09",
  },
  {
    id: 107,
    customer: "Dan Miller",
    status: "placed",
    amount_cents: 3300,
    ordered_at: "2026-12-10",
  },
];

export function createStore(seed = SEED) {
  const orders = new Map(seed.map((o) => [o.id, { ...o }]));
  let nextId = Math.max(0, ...orders.keys()) + 1;

  return {
    list({ status } = {}) {
      const all = [...orders.values()];
      return status ? all.filter((o) => o.status === status) : all;
    },
    get(id) {
      return orders.get(id);
    },
    create({ customer, amount_cents }) {
      const order = {
        id: nextId++,
        customer,
        status: "placed",
        amount_cents,
        ordered_at: new Date().toISOString().slice(0, 10),
      };
      orders.set(order.id, order);
      return order;
    },
    update(id, changes) {
      const order = orders.get(id);
      if (!order) return undefined;
      Object.assign(order, changes);
      return order;
    },
    remove(id) {
      return orders.delete(id);
    },
  };
}
