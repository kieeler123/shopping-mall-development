# Day 36 · delete orders and handle failures / Overview

2026-12-15 · Next.js / React / TypeScript

## 01 · Learning goal

Cancel without sending a request. Keep the list available for a retry on failure. On success, remove only the selected card. Check these behaviors at both the API and UI levels.

## 02 · Data flow across Days 33–36

| Day | HTTP | API | React |
|---|---|---|---|
|33|GET|200 · orders|loadOrders → setOrders|
|34|PATCH /[id]|200 · Order|map|
|35|POST|201 · order|refetch → GET|
|36|DELETE /[id]|204 · ∅|filter|

After POST, refetch the server-assigned ID and calculated total. DELETE already has the target ID, so a 204 is enough to filter it out. The successful UI deletion showed a single 57 ms Fetch/XHR request.

## 03 · Reconstructed route handler

`app/api/admin/orders/[id]/route.ts` · NextRequest / NextResponse · `@/lib/adminOrderStore`


```typescript
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { success: false, error: "올바른 주문 ID를 입력하세요." },
      { status: 400 },
    );
  }
  const index = adminOrders.findIndex(item => item.id === orderId);
  if (index === -1) {
    return NextResponse.json(
      { success: false, error: "주문을 찾을 수 없습니다." },
      { status: 404 },
    );
  }
  adminOrders.splice(index, 1);
  return new NextResponse(null, { status: 204 });
}
```


Convert the path segment to a number and check for a positive safe integer. The route returned 400 for abc and 404 for the absent ID 999. Number also accepts 1e0 as 1. Validate the raw segment first if only decimal digits are allowed.

Index 0 identifies the first order. A falsy check rejects it and lets -1 through. Return on -1 because splice(-1, 1) would remove the last order. A const binding still permits array mutation.

## 04 · Deletion in the implemented hook


```typescript
const deleteOrder = useCallback(async (id: number): Promise<boolean> => {
  if (mutationLockRef.current) return false;
  mutationLockRef.current = true;
  setDeleteError(null);
  setDeletingOrderId(id);
  try {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`주문 삭제 실패: ${response.status}`);
    }
    mutationVersionRef.current += 1;
    setOrders(prev => prev.filter(order => order.id !== id));
    return true;
  } catch (err: unknown) {
    setDeleteError(getErrorMessage(err));
    return false;
  } finally {
    mutationLockRef.current = false;
    setDeletingOrderId(null);
  }
}, []);
```


The ref switches immediately. State conveys the target ID and error to the UI. The shared lock also blocks PATCH on other orders. On success filter produces a new array. The catch block leaves the list alone.

Code review showed two guards. A newer GET supersedes an older requestId. If a mutation succeeds during a read, a version mismatch makes the current read retry. This race was not independently reproduced.

## 05 · UI and cancellation


```typescript
const isDisabled = isUpdating || isDeleting || isMutating;
const handleDelete = async () => {
  if (isDisabled) return;
  const confirmed = window.confirm(
    `주문 #${order.id}을 삭제하시겠습니까?\n삭제한 주문은 복구할 수 없습니다.`,
  );
  if (!confirmed) return;
  await onDelete(order.id);
};
```


Should order 3 remain after cancellation? Yes. The early return skips onDelete, leaving the request log empty. The page derives isMutating from either active ID. Only the target card shows deletion in progress.

## 06 · Both console experiments in one function


```javascript
async function test(parse) {
  try {
    const response = new Response(null, { status: 204 });
    console.log("A", response.status, response.ok);
    if (!response.ok) throw new Error("주문 삭제 실패");
    console.log("B");
    if (parse) await response.json();
    console.log("C");
  } catch (error) {
    console.log("D", error);
  } finally {
    console.log("E");
  }
  console.log("F");
}
// await test(true)
// await test(false)
```


- true → A → B → D → E → F · Unexpected end of input
- false → A → B → C → E → F

Both runs reported 204 and ok=true. Parsing the empty body skipped C in the first run. The handler caught the rejection without rethrowing and returned no value, so both test calls fulfilled with undefined. The real deletion function returns false on failure.

## 07 · Production considerations

The in-memory store resets on server restart. The maximum-plus-one rule reused ID 3. A delayed retry could target a different order, so consider non-reusable IDs and retained cancellation history in production. Reconcile server state before retrying an ambiguous network failure.
