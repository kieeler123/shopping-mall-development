# Day 37 · Databases and persistence

Next.js Shopping Mall · TypeScript · 100 min

> How does an in-memory array differ from database storage? On Day 36 the deleted order stayed gone after F5. What happens when the server process itself restarts?

## 01 · Success criteria

Create an order absent from the seed data and update its status. Restart Next.js, read the same ID and compare the customer label, items, total and updated status. After deletion, another restart should leave that test order absent.

## 02 · 100-minute session

| Minutes | Step | Check |
|---|---|---|
|10|Review Day 36|Distinguish page reload from process restart|
|15|Inspect storage|Trace array imports, DB connections, schemas and seeds|
|15|Model tables|Map the order primary key to its line items|
|25|Connect storage|Reuse an existing DB or configure persistent storage and wire CRUD|
|15|Coding exercise|Read one ID and separate missing rows from database failures|
|15|Restart test|Read back and record creation, update and deletion outcomes|
|5|Review|Explain any difference between expected and observed results|

## 03 · Storage and schema

1. Trace adminOrders from `lib/adminOrderStore.ts` through push, find and splice in both route handlers. F5 can leave the server array alive. A fresh process recreates the module’s seed array.
2. Inspect package.json, database clients, migrations and environment variable names. Reuse an order database if present. Otherwise consider file-backed SQLite locally. Avoid an in-memory database or a file reset at startup.
3. A table groups rows with the same structure. A primary key uniquely identifies each row. A foreign key links multiple line items to their parent order. One possible schema follows.

```text
orders(id PK, name, phone, address, total_price, created_at, status)
order_items(id PK, order_id FK → orders.id, product_id, name, price, quantity)
```

Day 36 reused deleted ID 3 under the maximum-plus-one rule. A primary key ensures uniqueness among current rows. Check ID reuse separately against the generator policy. Save the order and its items in one transaction and preserve the existing Order response shape.

## 04 · CRUD and coding exercise

`/api/admin/orders` · `/api/admin/orders/[id]`

| CRUD | HTTP | DB | API |
|---|---|---|---|
|Create|POST|INSERT|201|
|Read|GET|SELECT|200|
|Update|PATCH|UPDATE … WHERE id = ?|200|
|Delete|DELETE|DELETE … WHERE id = ?|204|

Use the same database for all four operations. Keep access on the server and bind parameters. Implement the lookup and optionally the status update. These are target function types.

```typescript
type GetOrderById = (id: number) => Promise<Order | null>;
type UpdateOrderStatus = (id: number, status: OrderStatus) => Promise<Order | null>;
```

- Validate a positive safe integer at the route boundary. Invalid input yields 400. A missing row returns null from the function and maps to 404 in the handler.
- Propagate database failures for a 500 response. Test the function and use the existing list GET without adding a new single-order endpoint.

## 05 · Restart test sheet

Use a development database. Stop the app with Ctrl+C and run npm run dev again in the same project for each restart. Do not run a reset script. Fill in results after the exercise.

| Action | Expected | Actual |
|---|---|---|
|POST D37-A|201, record returned ID|—|
|PATCH → 배송중|200, same ID|—|
|Restart → GET|Status, items and total match|—|
|DELETE D37-A|Only recorded ID deleted, 204|—|
|Restart → GET|Target absent, other orders intact|—|

## 06 · Review and deliverables

An order survives F5. Which next step tests persistence?

- A. Inspect React state
- B. Restart the server and read the edited values for the same ID
- C. Submit the order again

<details>
<summary>Answer and explanation</summary>

**B.** Comparing changed values on a non-seed order distinguishes a real persisted update from re-created seed data.

</details>

Submit a storage change summary, the ID lookup function and the before/after test sheet. Exclude connection secrets and authentication cookies.