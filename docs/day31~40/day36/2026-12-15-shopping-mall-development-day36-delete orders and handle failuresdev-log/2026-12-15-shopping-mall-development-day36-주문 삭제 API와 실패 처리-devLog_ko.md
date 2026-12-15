# Day 36 · 주문 삭제 API와 실패 처리 / 개발일지

2026-12-15 · Next.js / React / TypeScript

## 01 · 오늘의 작업

Day 35의 등록과 재조회 흐름에서 출발해 관리자 주문 삭제를 연결했다. 실패 시 사용자가 선택한 주문이 화면에 남고 다시 조작할 수 있는지가 핵심이었다.

## 02 · 파일별 변경 범위

- `app/api/admin/orders/[id]/route.ts` — PATCH 유지, DELETE 추가
- `hooks/useOrders.ts` — 공통 잠금, 삭제 상태, 오래된 조회 방어
- `components/OrderCard.tsx` — 확인창과 버튼 비활성화
- `page.tsx` — props 전달, 누락됐던 오류 영역 연결
- `lib/adminOrderStore.ts` · `app/api/admin/orders/route.ts` — 기존 배열과 채번 방식 검토, 변경 기록 없음

## 03 · Postman 수동 검증

| # | HTTP | 결과 |
|---|---|---|
|01|GET|2건, 초기 상태 코드는 미확인|
|+|POST ∅|400 · JSON 파싱 실패|
|02|POST|201 · #3 · 190,000 KRW · 40 ms|
|03|DELETE /abc|400 · 32.66 s|
|04|DELETE /999|404 · 139 ms|
|05|DELETE /3|204 · 25 ms|
|06|GET|200 · count 2 · 275 ms|
|07|DELETE /3|404 · 23 ms|
|08|POST|201 · #3 · 16 ms|
|09|PATCH /3|200 · 배송중 · 159,000 KRW · 28 ms|

처음 POST는 raw 입력창이 비어 있었다. JSON을 넣어 재전송하자 89,000 × 2 + 12,000 = 190,000원이었다. 재등록 후 PATCH에서 129,000 + 15,000 × 2 = 159,000원도 확인했다. 최초 DELETE 지연 원인은 미확정이다. TEST 02의 자동 검사 4/5는 실패 항목을 확인하지 못했다.

## 04 · 브라우저 검증 7/8 완료

1. 폼과 카드 표시. 조회 취소 한 건과 200을 관찰했다.
2. 취소 후 #3 유지, Fetch/XHR 0건.
3. 확인 후 204 한 건, 새로고침 없이 #3 제거.
4. F5 후 GET 200, #3 미표시.
5. 부분 확인. 3G에서 pending 한 건과 비활성화 확인. 연속 클릭 횟수는 미확인.
6. Offline에서 #2 유지. 등록과 삭제에 각각 Failed to fetch가 표시됐다.
7. 삭제 후 POST 201과 GET 200이 이어졌다.
8. 연결 복구 후 #2 PATCH 200, 상품준비중에서 배송중으로 변경.

## 05 · 수정 기록과 회고

페이지가 deleteError를 읽지 않아 Hook의 오류를 표시할 수 없었다. 구조 분해에 추가하고 등록 폼 아래에 연결했다.


```typescript
const { deleteError, deleteOrder, deletingOrderId } = useOrders();
// JSX
{deleteError && <p role="alert">삭제 오류: {deleteError}</p>}
```


객관식은 B/B, C/C, D/C로 2/3이었다. 재도전 A/B 뒤 콘솔에서 JSON 파싱 유무를 비교했다. 코딩은 50 → 70점. 두 번째에는 잠금과 finally를 복원했지만 첫 시도에서 맞힌 ok 검사와 filter 문법을 놓쳤다. 다음에는 오류 경로부터 적고 빈 편집기에서 다시 작성한다.

## 06 · Git

```text
feat(orders): 관리자 주문 삭제와 실패 처리 추가

동적 경로에서 ID를 검증하고 삭제 성공 시 204를 반환한다.
삭제 확인과 공통 잠금을 연결하고 성공 후에만 목록을 갱신한다.
실패하면 기존 목록을 유지하고 오류를 표시한다.

docs(orders): Day 36 삭제 실습과 204 파싱 오답 기록
```
