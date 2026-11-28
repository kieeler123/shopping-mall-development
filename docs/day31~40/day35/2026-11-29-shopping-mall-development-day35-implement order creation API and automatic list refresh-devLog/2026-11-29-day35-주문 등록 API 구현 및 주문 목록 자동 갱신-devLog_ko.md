# Day 35 — 개발일지

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

## 오늘 진행한 작업

POST와 JSON, 생성 입력 타입, 서버 검증, Postman 테스트 절차, 등록 폼, 목록 재조회, UTC/KST를 학습했다.

## 실제로 관찰한 오류 및 현상

사용자가 useOrders 전체 코드와 TS2339: Property refetch does not exist 오류를 제공했다. 기존 주문 날짜가 변경되지 않는 현상도 질문했다.

## 원인 분석 및 해결 과정

기존 조회 함수는 useEffect 내부에 한정되어 있었고 반환 객체에 refetch가 없었다. 재사용 가능한 조회 함수와 반환 계약을 설계했다. 날짜는 UTC 출력과 KST 달력 날짜, 기존 저장값을 구분했다.

## 검증 결과

사용자가 UTC/KST 이해 완료를 명시했다. 최종 프로젝트 전체 소스, 실제 HTTP 응답 및 모든 테스트의 성공 여부는 이 문서에서 독립 검증하지 않았다.

## 회고 및 다음 과제

서버 데이터와 UI 상태의 동기화가 핵심이다. Day 36에는 DELETE 성공 시에만 목록을 갱신하고 실패 시 목록을 유지한다.

