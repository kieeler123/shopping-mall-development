# Day 36 학습 계획 — DELETE와 주문 삭제

> Next.js Shopping Mall · React · TypeScript · 90–110분

## 학습 목표

삭제 버튼·확인·API·목록 갱신을 연결하고, 선택한 주문만 삭제한다. 삭제 실패 시 기존 목록을 유지하고 오류를 표시한다.

## 핵심 질문

삭제 실패 시 UI는 어떻게 동작해야 할까?

## 학습 범위

DELETE, 동적 Route의 ID, 대상 존재 여부, 실패 처리, 중복 요청 차단, 성공 후 목록 갱신. DB 영속화와 실제 결제 주문의 삭제 정책은 별도 과제다.

## 단계별 일정

| 단계 | 시간 | 실습 |
|---|---:|---|
| 1. Day 35 복습 | 10분 | POST, refetch, response.ok |
| 2. DELETE 개념 | 10분 | ID, 200/204, 400, 404 |
| 3. DELETE API | 20분 | [id]/route.ts, ID 검증, 공유 저장소에서 삭제 |
| 4. Postman | 15분 | 정상, 잘못된 ID, 없는 ID, 후속 GET |
| 5. useOrders | 20분 | deleteOrder, deleteError, 잠금, 성공 시 filter |
| 6. UI 연결 | 15분 | 삭제 버튼, 확인, disabled, 오류 표시 |
| 7. 최종 검증 | 10분 | 성공·실패·취소·중복 클릭 |

## 프로젝트 연결

`app/api/admin/orders/[id]/route.ts`의 기존 PATCH는 유지하고 DELETE를 추가한다. 실제 경로와 저장소 export는 프로젝트에서 확인한다. `useOrders`는 삭제 요청과 상태를 담당하고 `OrderCard`는 확인 및 버튼, 관리자 페이지는 오류 표시와 props 전달을 담당한다.

## 서버 설계 (학습용 계약)

- `DELETE /api/admin/orders/3` — 본문 없이 ID로 대상 식별.
- `await context.params`로 ID를 읽고 양의 안전한 정수인지 확인한다.
- 잘못된 ID는 400, 없는 주문은 404, 성공은 204 (본문 없음).
- GET/PATCH/POST와 동일한 저장소에서 대상만 제거한다.

## 클라이언트 핵심 코드 (학습용 부분 예시)

```tsx
const response = await fetch(`/api/admin/orders/${id}`, {
  method: "DELETE",
});
if (!response.ok) {
  throw new Error(`삭제 실패: ${response.status}`);
}
setOrders(prev => prev.filter(order => order.id !== id));
```

204 응답에는 `response.json()`을 호출하지 않는다. 실제 Hook에서는 try/catch/finally, deleteError, deletingOrderId, useRef 잠금을 추가하고 PATCH와 DELETE가 동시에 같은 주문을 수정하지 않도록 조정한다. 진행 중 GET의 오래된 응답이 삭제된 주문을 되살리지 않도록 요청 순서도 확인한다. filter 대신 성공 후 refetch를 사용하는 방식도 가능하다.

## 검증 기준

- [ ] 확인 취소 시 DELETE 요청 없음
- [ ] 정상 삭제 시 선택한 주문만 사라짐
- [ ] 후속 GET에서도 삭제된 주문 없음
- [ ] 잘못된 ID → 400
- [ ] 존재하지 않는 ID → 404
- [ ] 실패 시 기존 목록 유지 및 오류 표시
- [ ] 요청 중 중복 클릭 차단, finally에서 잠금 해제
- [ ] 기존 POST/PATCH 기능 유지

**팁:** Network에서 DELETE 응답과 후속 GET을 확인한다. 네트워크 오류는 서버에서 삭제가 이미 이루어졌을 가능성도 있으므로 재조회로 실제 상태를 확인한다. 실서비스는 주문의 물리 삭제보다 취소·소프트 삭제·감사 기록이 적절할 수 있다.

## 완료 산출물

성공한 경우에만 목록을 갱신하는 deleteOrder 함수, 삭제 확인 UI, 실패 표시, 테스트 기록. 아직 Day 36 실습 전이며 위 내용은 계획이다.
