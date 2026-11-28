# Day 36 Learning Plan — DELETE and Order Deletion

> Next.js Shopping Mall · React · TypeScript · 90–110 minutes

## Learning objectives

Connect the delete button, confirmation, API, and list refresh to delete only the selected order. On failure, preserve the existing list and display an error.

## Key question

How should the UI behave when deletion fails?

## Learning scope

DELETE, dynamic route IDs, target existence checks, failure handling, duplicate request prevention, and list updates after success. Database persistence and deletion policies for real paid orders are separate tasks.

## Step-by-step schedule

| Step                   |   Time | Practice                                                   |
|------------------------|-------:|------------------------------------------------------------|
| 1\. Day 35 review      | 10 min | POST, refetch, response.ok                                 |
| 2\. DELETE concepts    | 10 min | ID, 200/204, 400, 404                                      |
| 3\. DELETE API         | 20 min | \[id\]/route.ts, ID validation, deletion from shared store |
| 4\. Postman            | 15 min | Valid, invalid ID, missing ID, follow-up GET               |
| 5\. useOrders          | 20 min | deleteOrder, deleteError, lock, filter on success          |
| 6\. UI integration     | 15 min | Delete button, confirmation, disabled, error display       |
| 7\. Final verification | 10 min | Success, failure, cancellation, repeated clicks            |

## Project integration

Keep the existing PATCH handler in `app/api/admin/orders/[id]/route.ts` and add DELETE. Verify the actual path and store exports in the project. `useOrders` handles deletion requests and state, `OrderCard` handles confirmation and the button, and the admin page displays errors and passes props.

## Server design (learning API contract)

- `DELETE /api/admin/orders/3` — identify the target by ID without a request body.
- Read the ID with `await context.params` and verify that it is a positive safe integer.
- Return 400 for an invalid ID, 404 for a nonexistent order, and 204 on success (no body).
- Remove only the target from the same store used by GET/PATCH/POST.

## Core client code (partial learning example)

``` tsx
const response = await fetch(`/api/admin/orders/${id}`, {
  method: "DELETE",
});
if (!response.ok) {
  throw new Error(`Deletion failed: ${response.status}`);
}
setOrders(prev => prev.filter(order => order.id !== id));
```

Do not call `response.json()` on a 204 response. In the actual Hook, add try/catch/finally, deleteError, deletingOrderId, and a useRef lock; coordinate PATCH and DELETE so they do not modify the same order concurrently. Check request ordering so that a stale in-flight GET response cannot restore a deleted order. Refetching after success is also an alternative to filter.

## Verification criteria

- [ ] Cancelling confirmation sends no DELETE request
- [ ] Successful deletion removes only the selected order
- [ ] The deleted order is absent from a follow-up GET
- [ ] Invalid ID → 400
- [ ] Nonexistent ID → 404
- [ ] Failure preserves the existing list and displays an error
- [ ] Prevent repeated clicks while pending and release the lock in finally
- [ ] Existing POST/PATCH functionality remains intact

**Tip:** Check the DELETE response and follow-up GET in Network. A network error may occur even if the server has already deleted the order, so refetch to verify the actual state. In production, cancellation, soft deletion, and audit records may be more appropriate than physical deletion.

## Deliverables

A deleteOrder function that updates the list only on success, deletion confirmation UI, failure display, and test records. Day 36 practice has not yet started; this document is a plan.
