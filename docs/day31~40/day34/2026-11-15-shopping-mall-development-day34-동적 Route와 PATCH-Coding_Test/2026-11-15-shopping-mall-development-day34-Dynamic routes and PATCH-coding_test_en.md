# Day 34 — Coding Challenge

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## Coding task

Implement admin order PATCH updates, reflect successful changes in React, and prevent duplicate submissions while the request is pending.

## Requirements

Use /api/admin/orders/${id}; send JSON status; report errors in updateError; update one order with map; release useRef lock in finally; disable the select while updating.

## Starter code

```tsx
// app/admin/orders/hooks/useOrders.ts (핵심 부분)
const updateOrderStatus = async (id: number, status: OrderStatus) => {
  const response = await fetch(`/api/orders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const updatedOrder: Order = await response.json();
  setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
};
```

## Model solution

<details>
<summary>모범 답안 / Model solution</summary>

```tsx
// 관리자 API 연결 + 요청 중 잠금 (학습 예시)
const updatingRef = useRef(false);
const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
const [updateError, setUpdateError] = useState<string | null>(null);

const updateOrderStatus = useCallback(async (id: number, status: OrderStatus): Promise<Order | null> => {
  if (updatingRef.current) return null;
  updatingRef.current = true;
  setUpdatingOrderId(id);
  setUpdateError(null);
  try {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error(`주문 상태 변경 실패: ${response.status}`);
    const updatedOrder: Order = await response.json();
    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    return updatedOrder;
  } catch (err) {
    setUpdateError(err instanceof Error ? err.message : "알 수 없는 오류");
    return null;
  } finally {
    updatingRef.current = false;
    setUpdatingOrderId(null);
  }
}, []);

// OrderCard: <select disabled={isUpdating}> ... </select>
// AdminOrdersPage: isUpdating={updatingOrderId === order.id}
```

</details>

## Test instructions

User reported a successful admin PATCH test in Postman. A browser screenshot confirmed admin GET success:true and count:2. Actual loading/duplicate-prevention behavior was not independently evidenced.

## Multiple-choice self-test (5)

### Q1. Where is the orders array in the GET response?

- A. data itself
- B. data.orders
- C. data.status
- D. headers

<details>
<summary>정답 및 해설 / Answer</summary>

B

The response is {success,count,orders}.

</details>

### Q2. Which HTTP method updates part of a resource?

- A. GET
- B. POST
- C. PATCH
- D. DELETE

<details>
<summary>정답 및 해설 / Answer</summary>

C

PATCH updates the status.

</details>

### Q3. Which field contains admin order line items?

- A. product
- B. items
- C. sku
- D. orders

<details>
<summary>정답 및 해설 / Answer</summary>

B

Order has items: OrderItem[].

</details>

### Q4. Which Hook served as a request lock?

- A. useRef
- B. useId
- C. useMemo
- D. useContext

<details>
<summary>정답 및 해설 / Answer</summary>

A

The current property is the lock flag.

</details>

### Q5. How do we preserve the list on PATCH failure?

- A. Clear orders
- B. Hide the list
- C. Separate updateError
- D. Reload

<details>
<summary>정답 및 해설 / Answer</summary>

C

Separate loading and mutation errors.

</details>
