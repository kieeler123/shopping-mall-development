# Day 34 학습 계획 — 동적 Route와 PATCH

**Next.js Shopping Mall · 2026-11-15 · 약 90–120분**

## 학습 목표
동적 URL 세그먼트 `[id]`에서 주문 ID를 가져오고, PATCH API로 주문 상태를 변경한 뒤 React 관리자 화면과 서버 상태를 일치시킨다.

## 핵심 질문
> `/api/orders/123`에서 `123`은 어떻게 서버에 전달되고, 어떤 검증을 거쳐 주문 상태를 바꿀까?

## 핵심 개념
| 개념 | 역할 | 예시 |
|---|---|---|
| Dynamic Route | URL 일부를 변수로 처리 | `app/api/admin/orders/[id]/route.ts` |
| URL Parameter | 수정할 주문 식별 | `params.id` |
| PATCH | 기존 주문의 일부 변경 | `status` 수정 |
| Validation | ID·요청 본문·상태값 검사 | 400 / 404 |
| UI Synchronization | 서버 응답을 React 상태에 반영 | `setOrders()` |

**팁:** 관리자 주문 데이터(`Order`)와 공개 데모용 `SimpleOrder`는 구조와 상태값이 다르므로 API를 혼합하지 않는다.

## 단계별 일정

### Step 1. Dynamic Route와 URL 파라미터 이해 (15분)
- `[id]` 폴더가 URL의 동적 부분과 대응하는 원리 학습
- `context.params`에서 ID 추출
- 파일: `app/api/admin/orders/[id]/route.ts`

### Step 2. PATCH API 입력 검증 설계 (20분)
- 양의 정수 ID 검사
- 존재하지 않는 주문 404 처리
- JSON 본문 및 허용된 `OrderStatus` 검사
- 파일: `types/order.ts`, `lib/adminOrderStore.ts`

### Step 3. 관리자 PATCH API 구현 (20분)
- `adminOrders`에서 주문 검색
- 상태 수정 후 변경된 주문 객체 반환
- 파일: `app/api/admin/orders/[id]/route.ts`

### Step 4. API 단독 테스트 (15분)
- 정상 상태 변경 요청
- 잘못된 ID·없는 ID·허용되지 않는 상태 확인
- 도구: Postman / 브라우저 개발자 도구

### Step 5. useOrders와 PATCH 연결 (20분)
- `fetch('/api/admin/orders/${id}', { method: 'PATCH' })`
- 응답 객체로 `setOrders()` 갱신
- 조회 오류와 수정 오류 분리
- 파일: `useOrders.ts`

### Step 6. OrderCard 로딩·중복 요청 방지 (15분)
- 수정 중 드롭다운 비활성화
- `isUpdating`과 `updatingOrderId` 연동
- `useRef` 잠금 및 `finally` 해제
- 파일: `OrderCard.tsx`, `AdminOrdersPage`

## Dynamic Route 핵심 코드

```ts
const { id } = await context.params;
const orderId = Number(id);
if (!Number.isInteger(orderId) || orderId <= 0) {
  return NextResponse.json({ error: "올바른 주문 ID가 아닙니다." }, { status: 400 });
}
```

## PATCH 요청 예시

```ts
const response = await fetch(`/api/admin/orders/${id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status }),
});
if (!response.ok) throw new Error(`주문 상태 변경 실패: ${response.status}`);
const updatedOrder: Order = await response.json();
setOrders((prev) => prev.map((order) =>
  order.id === updatedOrder.id ? updatedOrder : order
));
```

## 주문 상태 변경 응답 예시
```json
{
  "id": 1,
  "name": "김철수",
  "phone": "010-1234-5678",
  "address": "서울시 강남구",
  "items": [{ "productId": 1, "name": "무선 키보드", "price": 59000, "quantity": 1 }],
  "totalPrice": 59000,
  "createdAt": "2026-11-15",
  "status": "배송중"
}
```
위 JSON은 응답 형식 예시이며 특정 상태로의 실제 변경을 입증하는 기록은 아니다.

## 테스트 체크리스트
- [ ] 존재하는 주문의 PATCH 요청이 성공한다.
- [ ] 잘못된 ID는 400을 반환한다.
- [ ] 없는 주문 ID는 404를 반환한다.
- [ ] 허용되지 않은 상태는 400을 반환한다.
- [ ] 성공 응답이 관리자 UI에 반영된다.
- [ ] 수정 중 로딩 표시와 중복 요청 방지가 동작한다.

## 실제 학습 기록과 검증 범위
- **확인됨:** 관리자 GET API가 주문 2건을 반환하는 화면을 확인했다.
- **확인됨:** 관리자 PATCH API 테스트 성공을 보고했다.
- **구현 안내:** `useOrders.ts`의 PATCH 경로 연결, `OrderCard` 로딩 표시 및 `useRef` 잠금 코드를 학습했다.
- **추가 검증 필요:** 브라우저에서 로딩 표시·중복 클릭 방지가 실제로 동작하는지, 오류 케이스별 HTTP 상태가 기대와 일치하는지.
- **주의:** 메모리 배열은 서버 재시작 후 영구 보존되지 않는다. 관리자 인증도 별도 과제다.

## 완료 기준
동적 ID를 올바르게 해석하고, 서버에서 요청을 검증한 뒤 PATCH 결과를 React 주문 목록에 반영할 수 있다.

**팁:** API 자체를 먼저 테스트하고, 그다음 Hook과 UI를 연결하면 서버 문제와 화면 문제를 분리해서 찾기 쉽다.
