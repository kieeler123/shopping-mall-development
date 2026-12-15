# Day 36 · 주문 삭제 API와 실패 처리 / 총정리

2026-12-15 · Next.js / React / TypeScript

## 01 · 학습 목표

삭제를 취소하면 요청을 보내지 않는다. 실패하면 목록과 재시도 수단을 유지하고, 성공하면 선택한 카드만 제거한다. 이 기준으로 API와 화면을 따로 확인했다.

## 02 · Day 33–36 데이터 흐름

| Day | HTTP | API | React |
|---|---|---|---|
|33|GET|200 · orders|loadOrders → setOrders|
|34|PATCH /[id]|200 · Order|map|
|35|POST|201 · order|refetch → GET|
|36|DELETE /[id]|204 · ∅|filter|

POST 후에는 서버에서 계산한 ID와 금액을 재조회한다. DELETE는 이미 ID를 알고 있으므로 204를 확인한 뒤 그 ID만 제외한다. 실제 정상 삭제 때 Fetch/XHR에는 57ms짜리 요청 한 건만 보였다.

## 03 · 서버 구현 재구성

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


URL의 문자열을 숫자로 바꾼 뒤 양의 안전한 정수인지 검사한다. abc는 400, 999는 유효하지만 없는 ID여서 404였다. 숫자 변환은 1e0도 1로 허용하므로 십진 숫자만 받으려면 변환 전 문자열 검사도 필요하다.

첫 주문의 인덱스는 0이다. !index로 검사하면 첫 주문은 거부하고 -1은 통과시킨다. splice(-1, 1)은 마지막 주문을 지우므로 반드시 -1에서 반환한다. const 배열도 내부 요소는 변경할 수 있다.

## 04 · 실제 Hook의 삭제 흐름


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


useRef는 렌더링 전에 잠금을 바꾼다. useState는 대상 ID와 오류를 화면에 전달한다. 공통 잠금 때문에 다른 주문의 PATCH도 잠시 막힌다. 성공 시 filter가 새 배열을 반환하며 catch에서는 목록을 건드리지 않는다.

오래된 GET 대응은 코드 검토로 확인했다. 새 GET이 먼저 시작되면 이전 requestId의 결과를 무시한다. 조회 중 변경이 성공해 mutationVersion이 달라지면 최신 GET이 다시 조회한다. 이 경합은 별도로 재현하지 않았다.

## 05 · 화면과 취소 동작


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


취소 후 3번이 남아도 될까? 그렇다. 확인창에서 취소하면 onDelete에 도달하지 않으므로 요청 기록도 비어 있어야 한다. 페이지는 두 진행 ID 중 하나라도 null이 아니면 isMutating을 true로 계산한다. 해당 카드만 ‘삭제 중...’을 표시한다.

## 06 · 콘솔 비교 실험을 한 함수로 재구성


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

두 경우 모두 204, ok=true였다. 첫 실험에서는 빈 본문을 읽다가 C를 건너뛰었다. catch에서 다시 던지지 않고 반환값 없이 끝나므로 두 test() 모두 fulfilled(undefined)였다. 실제 삭제 함수에서는 실패를 false로 전달한다.

## 07 · 실무 복습

메모리 배열은 서버 재시작을 견디지 못한다. 최대 ID에 1을 더해 3번이 재사용된 것을 확인했다. 지연된 재시도가 다른 주문을 가리킬 수 있으므로 운영 환경에서는 재사용하지 않는 ID와 취소 이력 보존을 검토한다. 응답이 끊기면 재시도 전 서버 상태를 재조회한다.
