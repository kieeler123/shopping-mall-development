# Day 34 — 개발일지

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 오늘 진행한 작업

일반 주문 GET/PATCH 실습을 바탕으로 관리자 상세 주문 타입과 메모리 저장소를 구분했다. 관리자 GET API를 구현하고 useOrders의 fetch 주소 및 data.orders 파싱을 수정했다. 관리자 PATCH API를 구현·Postman 테스트했고, useOrders의 PATCH 주소 변경·상태 반영·로딩 UX·중복 요청 방지를 다뤘다. tsconfig 경로 별칭과 SimpleOrder/Order 타입 오류도 점검했다.

## 실제로 관찰한 오류 및 현상

실제 보고된 현상: 일반 PATCH /api/orders/123 → 404; 본문 없는 /api/orders/1 → 400; 일반 GET /api/orders?id=1에서 SHIPPED 확인. OrderCompletePage에서 item implicitly has any 오류. OrderSearch에서 SimpleOrder를 Order 상태에 대입하는 TS 오류. useOrders의 GET 응답을 배열로 가정한 코드 및 중복 검증 코드가 발견됐다.

## 원인 분석 및 해결 과정

관리자 GET은 /api/admin/orders를 호출하고 data.orders를 추출하도록 수정했다. 일반 주문과 관리자 주문 타입을 분리했다. OrderSearch에는 SimpleOrder 타입을 사용하도록 안내했다. 관리자 PATCH는 별도 경로와 한글 상태값을 사용한다. GET 오류와 PATCH 오류 상태를 분리하고, useRef로 요청 잠금을 추가하는 방식을 학습했다. OrderCompletePage의 any 오류는 useOrdersStorage 원본을 확인하지 않아 원인 확정 불가.

## 검증 결과

사용자 제공 브라우저 스크린샷에서 관리자 GET JSON success:true, count:2 확인. 사용자가 관리자 PATCH Postman 테스트 성공을 보고함. 사용자 진술상 관리자 페이지가 표시됨. 로딩 표시·중복 차단이 실제 브라우저에서 작동했다는 별도 화면/네트워크 증빙은 없음. 학습 퀴즈 채점 기록 없음.

## 회고 및 다음 과제

핵심 성과: API 응답 계약, 타입 일관성, 상태 갱신 흐름 이해. 후속 과제: OrderCompletePage의 useOrdersStorage 타입 확인, 주문별 독립 로딩 처리, DB 영속화, 관리자 인증 및 상태 전이 규칙.
