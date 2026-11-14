# Day 35 Learning Plan — POST API and Order Registration

**Next.js Shopping Mall · 2026-11-15 · 90–120 min**

## Learning objectives
Connect an order registration form to a POST API using a JSON request body, validate input on the server, and create a new order.

## Key question
> How does a request body reach the server, and how does the server create a new order?

## GET / PATCH / POST

| Method | Purpose | Example |
|---|---|---|
| GET | Read | Fetch orders |
| PATCH | Update | Change shipping status |
| POST | Create | Register a new order |

**Tip:** Server-side validation is required even when the client validates input. Keep SimpleOrder separate from the admin Order type.

## Step-by-step schedule

### Step 1. Understand POST and JSON bodies (10 min)
Compare GET/PATCH/POST, Content-Type, JSON.stringify(), request.json()
- File / tool: `Concepts`

### Step 2. Design the CreateOrderInput type (15 min)
Separate Order from creation input; identify server-generated fields
- File / tool: `types/order.ts`

### Step 3. Implement the POST API (20 min)
Validate body, calculate total, generate ID, save, respond 201
- File / tool: `app/api/admin/orders/route.ts`

### Step 4. Test with Postman (15 min)
Check valid, missing-field, and malformed JSON requests
- File / tool: `Postman / API`

### Step 5. Build the order registration form (25 min)
useState, fetch, loading/error UI, duplicate-submit prevention
- File / tool: `OrderCreateForm.tsx`

### Step 6. Connect the list and verify (15 min)
Show newly created order in the GET list
- File / tool: `AdminOrdersPage / useOrders`

## Client request example

```tsx
const response = await fetch("/api/admin/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "김민수",
    phone: "010-1234-5678",
    address: "서울시 강남구",
    items: [{ productId: 1, name: "무선 키보드", price: 59000, quantity: 1 }],
  }),
});
```


## Server handler outline

```ts
export async function POST(request: Request) {
  const body: unknown = await request.json();
  // Validate input, calculate total, generate ID, save order, return 201.
}
```


## Target response (illustrative; not yet verified)

```json
{
  "success": true,
  "order": {
    "id": 3,
    "name": "김민수",
    "phone": "010-1234-5678",
    "address": "서울시 강남구",
    "items": [{"productId": 1, "name": "무선 키보드", "price": 59000, "quantity": 1}],
    "totalPrice": 59000,
    "createdAt": "2026-11-15",
    "status": "주문완료"
  }
}
```

## Verification criteria

- [ ] Valid order → 201 Created
- [ ] Missing name/address → 400 Bad Request
- [ ] Quantity <= 0 → 400 Bad Request
- [ ] Malformed JSON → 400 Bad Request
- [ ] GET after creation → new order listed
- [ ] Prevent duplicate submissions

## Important notes
The current adminOrders store is an in-memory array, so orders may disappear after a server restart. Focus on API/form integration before persistent storage.
