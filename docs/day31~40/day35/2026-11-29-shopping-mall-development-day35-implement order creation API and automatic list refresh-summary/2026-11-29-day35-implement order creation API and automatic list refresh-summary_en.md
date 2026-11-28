# Day 35 — Complete Review

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

Submit an order through POST, validate and save it on the server, then refresh the admin list.

## HTTP and JSON

GET reads, PATCH updates, and POST creates. JSON.stringify serializes an object; request.json() parses the body. Return 201 for creation and 400 for invalid input.

## Types and validation

Pick name, phone, address and items from Order for CreateOrderInput. The server determines id, totalPrice, createdAt and status. Validate unknown input, reject blank strings, empty items and non-positive or fractional quantities. Types do not validate runtime input.

## Server and form

Calculate the total with reduce and assign an ID. Manage controlled inputs with useState, preventDefault, response.ok, try/catch/finally and a useRef lock.

## List synchronization

The supplied useOrders defined loadOrders inside useEffect and did not return refetch. Extract a reusable loading function and expose refetch. After POST succeeds, GET again and store data.orders. Separate creation and refresh errors.

## UTC and KST

toISOString() uses UTC. KST is UTC+9; shortly after midnight in Korea the UTC date can be the previous day. Changing date generation to Asia/Seoul does not rewrite stored createdAt strings.

## Production considerations

Memory storage is not durable. Production needs server-side product pricing, authorization, a database, concurrency and duplicate-request safeguards.


```tsx
type CreateOrderInput = Pick<Order, "name" | "phone" | "address" | "items">;
```


```tsx
const parts = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
}).formatToParts(new Date());
const get = (type: string) => parts.find(p => p.type === type)?.value;
const createdAt = `${get("year")}-${get("month")}-${get("day")}`;
```

Tip: inspect POST and subsequent GET separately in Network. A refresh failure after creation is not a creation failure.
