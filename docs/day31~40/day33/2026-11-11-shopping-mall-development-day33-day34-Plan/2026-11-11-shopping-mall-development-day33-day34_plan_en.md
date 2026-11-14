# Day 34 Learning Plan — Dynamic Routes and PATCH

**Next.js Shopping Mall · 2026-11-15 · Approximately 90–120 minutes**

## Learning objective
Read an order ID from a dynamic `[id]` segment, update an order's status with a PATCH API, and synchronize the React admin UI with the server response.

## Key question
> How does the server extract and validate `123` from `/api/orders/123` before updating the order?

## Core concepts
| Concept | Purpose | Example |
|---|---|---|
| Dynamic Route | Treat a URL segment as a variable | `app/api/admin/orders/[id]/route.ts` |
| URL Parameter | Identify the target order | `params.id` |
| PATCH | Partially update an existing order | `status` |
| Validation | Check ID, JSON, and status | 400 / 404 |
| UI Synchronization | Apply the server response to React state | `setOrders()` |

**Tip:** The admin `Order` model and public-demo `SimpleOrder` model are distinct. Do not mix their APIs or status values.

## Step-by-step schedule

### Step 1. Understand dynamic routes and URL parameters (15 min)
- Map `[id]` to the dynamic URL segment
- Extract the ID from `context.params`
- File: `app/api/admin/orders/[id]/route.ts`

### Step 2. Design PATCH input validation (20 min)
- Require a positive integer ID
- Return 404 for missing orders
- Validate JSON and the allowed `OrderStatus` values
- Files: `types/order.ts`, `lib/adminOrderStore.ts`

### Step 3. Implement the admin PATCH API (20 min)
- Find the order in `adminOrders`
- Update its status and return the updated order
- File: `app/api/admin/orders/[id]/route.ts`

### Step 4. Test the API independently (15 min)
- Test valid updates, invalid IDs, unknown IDs, and invalid statuses
- Tools: Postman / DevTools

### Step 5. Connect useOrders to PATCH (20 min)
- PATCH `/api/admin/orders/${id}`
- Update React state with `setOrders()` using the returned order
- Keep fetch errors separate from update errors
- File: `useOrders.ts`

### Step 6. Add loading and duplicate-request prevention (15 min)
- Disable the dropdown during an update
- Wire `isUpdating` to `updatingOrderId`
- Use a `useRef` lock and release it in `finally`
- Files: `OrderCard.tsx`, `AdminOrdersPage`

## Dynamic route example
```ts
const { id } = await context.params;
const orderId = Number(id);
if (!Number.isInteger(orderId) || orderId <= 0) {
  return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
}
```

## PATCH request example
```ts
const response = await fetch(`/api/admin/orders/${id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status }),
});
if (!response.ok) throw new Error(`Update failed: ${response.status}`);
const updatedOrder: Order = await response.json();
setOrders((prev) => prev.map((order) =>
  order.id === updatedOrder.id ? updatedOrder : order
));
```

## Illustrative response format
```json
{
  "id": 1,
  "name": "김철수",
  "phone": "010-1234-5678",
  "address": "서울시 강남구",
  "items": [{ "productId": 1, "name": "무선 키보드", "price": 59000, "quantity": 1 }],
  "totalPrice": 59000,
  "createdAt": "2026-11-15",
  "status": "배송중"
}
```
This is a sample response shape, not evidence of a particular successful status transition.

## Test checklist
- [ ] PATCH succeeds for an existing order
- [ ] Invalid IDs return 400
- [ ] Unknown IDs return 404
- [ ] Invalid status values return 400
- [ ] The admin UI reflects the returned order
- [ ] Loading feedback and duplicate-request prevention work

## Learning record and verification scope
- **Verified:** The admin GET API returned two orders in a browser screenshot.
- **User-reported:** The admin PATCH API test succeeded.
- **Covered in implementation guidance:** PATCH integration in `useOrders.ts`, loading feedback in `OrderCard`, and a `useRef` lock.
- **Needs further verification:** Loading and duplicate-click behavior in the browser, plus each error response case.
- **Limitation:** The in-memory store is not durable, and admin authentication is a separate task.

## Completion criterion
Extract and validate a dynamic ID, update the order through PATCH, and reflect the server response in the React order list.

**Tip:** Test the API on its own before wiring it to the UI; this makes debugging much easier.
