# Day 34 — Questions & Answers

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 1. Why not call setOrders(data) for GET?

<details>
<summary>정답 및 해설 / Answer</summary>

The response is an object containing an orders array.

Use data.orders and validate that it is an array.

</details>

## 2. Why return the updated Order directly from PATCH?

<details>
<summary>정답 및 해설 / Answer</summary>

The hook parses response.json() as an Order.

Keep server and client contracts consistent.

</details>

## 3. Why cannot SimpleOrder be assigned to Order?

<details>
<summary>정답 및 해설 / Answer</summary>

It lacks name, phone, address, items, and other fields.

Use distinct types for search and admin details.

</details>

## 4. Does @/ require installing a package?

<details>
<summary>정답 및 해설 / Answer</summary>

No; configure paths in tsconfig.json.

@/* → ./* resolves from the project root.

</details>

## 5. How were duplicate PATCH calls and list disappearance addressed?

<details>
<summary>정답 및 해설 / Answer</summary>

A useRef lock, disabled controls, and separate updateError.

Keep loading errors separate from mutation errors.

</details>
