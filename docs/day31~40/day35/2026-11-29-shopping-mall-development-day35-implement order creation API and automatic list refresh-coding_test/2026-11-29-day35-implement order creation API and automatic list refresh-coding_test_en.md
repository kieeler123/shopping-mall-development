# Day 35 — Coding Challenge

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

Write an order creation request and refresh the list on success. Preserve the list on failure, report errors and prevent duplicate submissions.

Hint: call refetch only after response.ok. Separate creation and refresh errors.

Checks: 201 for valid input; 400 for missing fields, malformed JSON or zero quantity; new order in GET; duplicate-click protection; KST date boundary. Code below is illustrative, not an execution result.


```tsx
async function submit(input: CreateOrderInput) {
  // TODO: POST, check response, refresh
}
```

<details>
<summary>Model solution and explanation</summary>


```tsx
const input: CreateOrderInput = {
  name: "김민수", phone: "010-1234-5678", address: "서울",
  items: [{ productId: 1, name: "Keyboard", price: 59000, quantity: 2 }],
};
const response = await fetch("/api/admin/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(input),
});
if (!response.ok) throw new Error(`POST failed: ${response.status}`);
await refetch();
```

Tip: inspect POST and subsequent GET separately in Network. A refresh failure after creation is not a creation failure.

</details>

## 1. What caused refetch TS2339?

<details>
<summary>Model solution and explanation</summary>

The hook return type did not expose refetch. Return a reusable loader.

</details>

## 2. Why can the list remain stale after POST?

<details>
<summary>Model solution and explanation</summary>

Server storage and React state are separate. Refresh with GET or update state from a successful response.

</details>

## 3. What do useRef and disabled do?

<details>
<summary>Model solution and explanation</summary>

Block duplicate calls immediately and show pending state.

</details>

## 4. How do UTC and KST differ?

<details>
<summary>Model solution and explanation</summary>

KST is UTC+9; slicing a UTC timestamp may yield a different calendar date.

</details>

## 5. Why do existing dates stay unchanged?

<details>
<summary>Model solution and explanation</summary>

Stored strings are not rewritten when creation logic changes.

</details>

