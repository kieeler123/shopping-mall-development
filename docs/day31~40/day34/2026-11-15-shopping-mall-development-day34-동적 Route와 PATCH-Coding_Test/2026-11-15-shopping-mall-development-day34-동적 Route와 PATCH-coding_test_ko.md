# Day 34 — 코딩 테스트

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 실습 문제

관리자 주문 카드에서 상태 변경 시 PATCH 요청을 보내고 성공 시 화면을 갱신하되, 요청 중 중복 호출을 차단하라.

## 요구사항

1) URL을 /api/admin/orders/${id}로 변경. 2) status를 JSON으로 전송. 3) 실패 시 updateError 표시. 4) 성공 시 해당 주문만 교체. 5) useRef 잠금·finally 해제. 6) OrderCard 선택 메뉴 disabled와 상태 메시지 표시.

## 시작 코드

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

## 모범 답안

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

## 테스트 방법

Postman PATCH /api/admin/orders/1 + {"status":"배송중"} → 200 및 수정된 Order 확인(대화에서 성공 보고). 브라우저 /api/admin/orders 응답 count:2 확인(스크린샷). 관리자 화면에서 선택 메뉴 비활성화·Network PATCH·새로고침 유지 여부는 개별 증빙이 제공되지 않았으므로 추가 확인 대상으로 기록.

## Multiple-choice self-test (5)

### Q1. GET 응답에서 주문 배열은 어디에 있는가?

- A. data 자체
- B. data.orders
- C. data.status
- D. response.headers

<details>
<summary>정답 및 해설 / Answer</summary>

B

{success,count,orders} 구조다.

</details>

### Q2. PATCH 요청의 HTTP 메서드는?

- A. GET
- B. POST
- C. PATCH
- D. DELETE

<details>
<summary>정답 및 해설 / Answer</summary>

C

일부 필드 수정에 PATCH를 사용했다.

</details>

### Q3. 관리자 상세 주문의 상품 목록 필드는?

- A. product
- B. items
- C. sku
- D. orders

<details>
<summary>정답 및 해설 / Answer</summary>

B

Order에는 items: OrderItem[]가 있다.

</details>

### Q4. 동시 PATCH 잠금에 사용한 Hook은?

- A. useRef
- B. useId
- C. useMemo
- D. useContext

<details>
<summary>정답 및 해설 / Answer</summary>

A

updatingRef.current를 잠금으로 사용했다.

</details>

### Q5. 관리자 PATCH 실패 시 목록을 유지하려면?

- A. orders를 비운다
- B. error로 목록 숨김
- C. updateError를 분리한다
- D. 페이지를 새로고침한다

<details>
<summary>정답 및 해설 / Answer</summary>

C

조회 오류와 수정 오류를 분리한다.

</details>
