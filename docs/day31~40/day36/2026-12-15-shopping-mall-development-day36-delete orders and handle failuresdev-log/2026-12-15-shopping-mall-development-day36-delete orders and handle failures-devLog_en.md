# Day 36 · delete orders and handle failures / Development log

2026-12-15 · Next.js / React / TypeScript

## 01 · Work completed

Extended Day 35’s create-and-refetch workflow with admin deletion. The key question was whether the selected order remained visible and usable after a failed attempt.

## 02 · Changes by file

- `app/api/admin/orders/[id]/route.ts` — added DELETE alongside PATCH
- `hooks/useOrders.ts` — shared lock, deletion state and stale-read guards
- `components/OrderCard.tsx` — confirmation and disabled controls
- `page.tsx` — wired props and the missing alert
- `lib/adminOrderStore.ts` · `app/api/admin/orders/route.ts` — reviewed array storage and ID allocation. No change recorded.

## 03 · Manual Postman checks

| # | HTTP | Observation |
|---|---|---|
|01|GET|Two orders. Initial status not shown.|
|+|POST ∅|400 · JSON parse failure|
|02|POST|201 · #3 · 190,000 KRW · 40 ms|
|03|DELETE /abc|400 · 32.66 s|
|04|DELETE /999|404 · 139 ms|
|05|DELETE /3|204 · 25 ms|
|06|GET|200 · count 2 · 275 ms|
|07|DELETE /3|404 · 23 ms|
|08|POST|201 · #3 · 16 ms|
|09|PATCH /3|200 · 배송중 · 159,000 KRW · 28 ms|

The initial raw body was empty. Sending JSON yielded 89,000 × 2 + 12,000 = 190,000 KRW. PATCH after re-creation confirmed 129,000 + 15,000 × 2 = 159,000 KRW. The first DELETE delay and the failed assertion behind TEST 02’s 4/5 remain unexplained.

## 04 · Browser checks, 7/8 complete

1. Form and cards rendered. One canceled read and one 200 appeared.
2. Cancel preserved #3 with zero Fetch/XHR requests.
3. Confirm returned one 204 and removed #3 without reload.
4. GET returned 200 after F5. Order 3 stayed absent.
5. Partial. One pending request and disabled controls on 3G. Repeated clicks were not isolated.
6. Offline preserved #2. Create and delete each displayed Failed to fetch.
7. Creation after deletion returned 201 followed by GET 200.
8. After reconnecting, PATCH #2 returned 200 and changed preparing to shipping.

## 05 · Corrections and reflection

The page initially omitted deleteError, hiding failures captured by the hook. Added it to destructuring and rendered the alert under the form.


```typescript
const { deleteError, deleteOrder, deletingOrderId } = useOrders();
// JSX
{deleteError && <p role="alert">삭제 오류: {deleteError}</p>}
```


The quiz scored 2/3 with B/B, C/C and D/C. After retry A/B, the console runs isolated JSON parsing. Coding improved from 50 to 70. The retry recovered locking and finally but lost the ok check and filter syntax. Next time, outline failures first and code from memory.

## 06 · Git

```text
feat(orders): add admin order deletion and failure handling

Validate the route ID and return 204 after deletion.
Confirm the action and share a lock with status updates.
Keep the list intact on failure and display an error.

docs(orders): record Day 36 deletion tests and 204 parsing mistakes
```
