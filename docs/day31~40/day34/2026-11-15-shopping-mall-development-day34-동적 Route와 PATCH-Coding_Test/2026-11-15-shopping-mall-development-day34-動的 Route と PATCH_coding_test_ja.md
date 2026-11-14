# Day 34 — コーディングテスト

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 課題

管理画面で注文状態をPATCH更新し、成功時のみUIを同期させ、リクエスト中の重複実行を防ぐ。

## 要件

管理APIのURLを使用。JSONのstatusを送信。失敗はupdateErrorに表示。成功時はmapで1件更新。useRefロックをfinallyで解除し、選択欄をdisabledにする。

## 開始コード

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

## 模範解答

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

## テスト方法

Postmanの管理PATCH成功はユーザー報告。ブラウザーの管理GETはsuccess:true、count:2を画像で確認。ローディング表示・重複防止の実動作は別途検証が必要。

## Multiple-choice self-test (5)

### Q1. GETの注文配列は？

- A. data自体
- B. data.orders
- C. data.status
- D. headers

<details>
<summary>정답 및 해설 / Answer</summary>

B

{success,count,orders}形式。

</details>

### Q2. 部分更新に使うHTTPメソッドは？

- A. GET
- B. POST
- C. PATCH
- D. DELETE

<details>
<summary>정답 및 해설 / Answer</summary>

C

PATCHで状態を更新。

</details>

### Q3. 詳細注文の商品一覧フィールドは？

- A. product
- B. items
- C. sku
- D. orders

<details>
<summary>정답 및 해설 / Answer</summary>

B

items: OrderItem[]。

</details>

### Q4. 重複リクエスト防止に使ったHookは？

- A. useRef
- B. useId
- C. useMemo
- D. useContext

<details>
<summary>정답 및 해설 / Answer</summary>

A

currentをロックとして利用。

</details>

### Q5. 更新失敗時も一覧を表示するには？

- A. 配列を空にする
- B. 一覧を隠す
- C. updateErrorを分離
- D. 再読込

<details>
<summary>정답 및 해설 / Answer</summary>

C

取得エラーと更新エラーを分離。

</details>
