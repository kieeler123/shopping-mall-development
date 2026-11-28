# Day 35 — Questions & Answers

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

## 1. Why use JSON.stringify for POST?

<details>
<summary>Model solution and explanation</summary>

It serializes the object into JSON text; request.json() parses it.

</details>

## 2. Why exclude id from CreateOrderInput?

<details>
<summary>Model solution and explanation</summary>

The server determines identifiers, timestamps, status and totals.

</details>

## 3. Do TypeScript types validate external input?

<details>
<summary>Model solution and explanation</summary>

No. Runtime validation is required.

</details>

## 4. What about quantity 0 or the string "2"?

<details>
<summary>Model solution and explanation</summary>

Reject with 400: require a positive integer number.

</details>

## 5. Why check response.ok?

<details>
<summary>Model solution and explanation</summary>

fetch does not reject merely because HTTP returns 400 or 500.

</details>

## 6. What caused refetch TS2339?

<details>
<summary>Model solution and explanation</summary>

The hook return type did not expose refetch. Return a reusable loader.

</details>

## 7. Why can the list remain stale after POST?

<details>
<summary>Model solution and explanation</summary>

Server storage and React state are separate. Refresh with GET or update state from a successful response.

</details>

## 8. What do useRef and disabled do?

<details>
<summary>Model solution and explanation</summary>

Block duplicate calls immediately and show pending state.

</details>

## 9. How do UTC and KST differ?

<details>
<summary>Model solution and explanation</summary>

KST is UTC+9; slicing a UTC timestamp may yield a different calendar date.

</details>

## 10. Why do existing dates stay unchanged?

<details>
<summary>Model solution and explanation</summary>

Stored strings are not rewritten when creation logic changes.

</details>

