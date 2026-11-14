# Day 34 — 총정리

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 학습 목표

동적 경로 [id]에서 주문 ID를 읽고, PATCH로 주문 상태를 검증·수정하며, 관리자 React 화면에 결과를 반영한다. 일반 주문(SimpleOrder)과 관리자 상세 주문(Order)의 타입 차이를 구분하고 경로 별칭을 점검한다.

## 오늘 배운 핵심 개념

Next.js Route Handler: context.params를 await해 id를 얻는다. GET /api/admin/orders는 {success,count,orders}를 반환한다. PATCH /api/admin/orders/[id]는 숫자 ID, 주문 존재 여부, JSON 본문, 허용 상태값(한글 6종)을 검증하고 수정된 Order 객체를 직접 반환한다. useOrders는 GET 응답의 data.orders를 저장하고 PATCH 성공 시 map으로 해당 주문만 교체한다. 로딩·변경 오류 분리, disabled, useRef 잠금도 학습했다.

## 실제로 작성하거나 수정한 코드

[확인된 코드·설정 요약]
- types/order.ts: OrderStatus(주문완료·결제완료·상품준비중·배송중·배송완료·취소완료), OrderItem(productId,name,price,quantity), 상세 Order.
- lib/adminOrderStore.ts: 학습용 관리자 주문 2건(김철수/이영희) 예시 데이터.
- app/api/admin/orders/route.ts: GET -> { success:true, count, orders }.
- app/api/admin/orders/[id]/route.ts: PATCH -> 검증 후 수정된 Order 반환.
- useOrders.ts: GET /api/admin/orders, PATCH /api/admin/orders/${id}, setOrders(prev => prev.map(...)).
- OrderCard.tsx: disabled={isUpdating}, '상태 변경 중...' 표시.
- tsconfig.json: "paths": { "@/*": ["./*"] }; 별도 설치 불필요.
- OrderSearch 오류: fetchOrderById의 SimpleOrder를 상세 Order 상태에 대입한 타입 불일치.

## 핵심 이해와 팁

API 응답 형태와 Hook의 파싱 로직을 반드시 일치시킨다. GET은 data.orders 배열, PATCH는 Order 단일 객체다. any 단언으로 타입 오류를 숨기지 않는다. useRef 잠금은 전체 주문에 한 번에 하나의 PATCH만 허용한다. 메모리 저장소는 재시작·배포 시 영속성을 보장하지 않는다. 실제 배포 전 관리자 인증·권한 검사 필수.
