# Day 36 · 주문 삭제 API와 실패 처리 / 코딩테스트

2026-12-15 · Next.js / React / TypeScript

## 01 · 안전한 주문 삭제 / 15–20분

React Hook 내부에서 함수 본문을 완성한다. 잠겨 있으면 요청 없이 false를 반환한다. 잠금 후 이전 오류를 지우고 ID를 표시한다. DELETE 성공 시에만 목록을 변경하고 true를 반환한다. 실패 시 오류를 저장하고 false를 반환한다. 직접 획득한 잠금은 항상 해제한다.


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


## 02 · 단계별 힌트

1. 잠금 검사는 try 전에 둔다. 차단된 호출이 다른 요청의 잠금을 풀면 안 된다.
2. 응답 상태를 먼저 판단한다. 204의 본문은 비어 있다.
3. ID가 다른 요소를 남긴다. 공통 정리는 반환 경로와 분리한다.

## 03 · 예상 테스트 케이스 / 초기 ID 1, 2, 3

| DELETE #3 | return | IDs | lock |
|---|---|---|---|
|204|true|1, 2|false|
|400 / 404 / 500|false|1, 2, 3|false|
|Offline|false|1, 2, 3|false|
|locked|false|1, 2, 3|true|

## 04 · 제출 기록과 부분 점수

### 1 · 50 / 100


```typescript
const response = await fetch(`/api/admin/orders/${id}`,method:"DELETE")
if(!response.ok){throw new Error("주문 삭제 실패")}
setOrders((prevOrders)=>prevOrders.filter((order)=>order.id!==id))
return true;
```


옵션 객체 중괄호가 빠졌다. ok 검사와 filter는 맞았지만 오류 처리와 잠금이 없었다.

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


setDeletingOrderId로 고치고 ok 검사를 복원한다. 화살표 함수 전체가 filter 괄호 안에 들어간다. 두 답안 모두 실행 전 문법 수정이 필요했다. 점수는 수동 채점이다.

| 항목 | 배점 | 1차 | 2차 |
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
<summary>모범 코드와 해설</summary>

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

연습용은 독립 잠금만 쓴다. 실제 Hook은 PATCH와 잠금을 공유하고 변경 버전을 증가시킨다. throw가 filter 실행을 막고 finally는 true 또는 false를 반환하기 전 잠금을 해제한다.

</details>
