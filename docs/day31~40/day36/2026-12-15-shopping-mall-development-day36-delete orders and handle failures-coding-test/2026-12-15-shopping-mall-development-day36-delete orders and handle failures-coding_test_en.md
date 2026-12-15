# Day 36 · delete orders and handle failures / Coding test

2026-12-15 · Next.js / React / TypeScript

## 01 · Safe deletion / 15–20 min

Complete the function inside a React hook. Return false without sending if locked. Once locked, clear the previous error and mark the ID. Update the list and return true only after DELETE succeeds. Store failures and return false. Always release a lock acquired by this call.


```typescript
type Order = { id: number; name: string; totalPrice: number };
const [orders, setOrders] = useState<Order[]>([
  {id: 1, name: "A", totalPrice: 59000},
  {id: 2, name: "B", totalPrice: 35000},
  {id: 3, name: "C", totalPrice: 159000},
]);
const [deleteError, setDeleteError] = useState<string | null>(null);
const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);
const deleteLockRef = useRef(false);
const deleteOrder = async (id: number): Promise<boolean> => {
  // TODO
};
```


## 02 · Hints

1. Guard before try so a blocked call cannot release another call’s lock.
2. Check status first. A 204 has no body.
3. Keep other IDs and give cleanup a single home.

## 03 · Expected cases / initial IDs 1, 2, 3

| DELETE #3 | return | IDs | lock |
|---|---|---|---|
|204|true|1, 2|false|
|400 / 404 / 500|false|1, 2, 3|false|
|Offline|false|1, 2, 3|false|
|locked|false|1, 2, 3|true|

## 04 · Submissions and partial credit

### 1 · 50 / 100


```typescript
const response = await fetch(`/api/admin/orders/${id}`,method:"DELETE")
if(!response.ok){throw new Error("주문 삭제 실패")}
setOrders((prevOrders)=>prevOrders.filter((order)=>order.id!==id))
return true;
```


The options object lacked braces. The ok guard and filter were correct. Error handling and locking were missing.

### 2 · 70 / 100


```typescript
if(deleteLockRef.current) return false
deleteLockRef.current=true
setDeleteError(null)
setDeletingOrder(id)
try {
  const response = await fetch(`/api/admin/orders/${id}`,{method:"DELETE"})
  setOrders((prevOrders)=>prevOrders.filter(order)=>order.id!==id)
  return true
} catch(error) {
  setDeleteError(error instanceof Error?error.message:"알수없는 오류 발생")
  return false
} finally {
  deleteLockRef.current = false
  setDeletingOrderId(null)
}
```


Use setDeletingOrderId, restore the ok check and put the entire arrow function inside filter. Both submissions needed syntax corrections before execution. Scores reflect manual review.

| Criterion | Max | First | Retry |
|---|---:|---:|---:|
|TypeScript|5|5|5|
|Lock|10|0|10|
|State|10|0|5|
|DELETE|15|10|15|
|response.ok|15|10|0|
|204|10|10|10|
|filter|15|15|5|
|catch|10|0|10|
|finally|10|0|10|
|Σ|100|50|70|

<details>
<summary>Solution and explanation</summary>

```typescript
const deleteOrder = async (id: number): Promise<boolean> => {
  if (deleteLockRef.current) return false;
  deleteLockRef.current = true;
  setDeleteError(null);
  setDeletingOrderId(id);
  try {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("주문 삭제 실패");
    setOrders(prev => prev.filter(order => order.id !== id));
    return true;
  } catch (error: unknown) {
    setDeleteError(error instanceof Error ? error.message : "알 수 없는 오류 발생");
    return false;
  } finally {
    deleteLockRef.current = false;
    setDeletingOrderId(null);
  }
};
```

The exercise uses a dedicated lock. The project shares it with PATCH and increments the version. Throw skips filter. Finally releases the lock before the caller receives either result.

</details>
