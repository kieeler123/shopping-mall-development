# Day 37 · DB와 영구 저장

Next.js Shopping Mall · TypeScript · 100 min

> 메모리 배열과 DB 저장의 차이는 무엇일까? Day 36에서 F5 후에도 주문이 사라진 상태였다. 서버 프로세스까지 종료했다가 다시 시작해도 같은 결과가 나올까?

## 01 · 성공 기준

초기 데이터에 없는 테스트 주문을 등록하고 상태를 변경한다. Next.js 서버를 재시작한 뒤 같은 ID로 조회해 주문명, 항목, 금액, 변경한 상태가 모두 유지되는지 확인한다. 삭제한 테스트 주문도 재시작 후 다시 나타나지 않아야 한다.

## 02 · 100분 실습 순서

| 분 | 단계 | 확인할 내용 |
|---|---|---|
|10|Day 36 복습|브라우저 새로고침과 서버 재시작 구분|
|15|저장소 조사|배열 참조, DB 연결, 스키마와 초기값 확인|
|15|테이블 설계|주문 기본 키와 상세 항목의 관계 그리기|
|25|저장소 연결|기존 DB를 활용하거나 영속 저장소를 구성하고 CRUD 연결|
|15|코딩테스트|ID로 한 건 조회하고 없는 주문과 DB 오류 구분|
|15|재시작 검증|등록·수정·삭제 결과를 재조회해 기록|
|5|회고|예상과 실제가 다른 원인 기록|

## 03 · 저장소 조사와 설계

1. `lib/adminOrderStore.ts`의 adminOrders와 두 route.ts에서 사용하는 push, find, splice를 추적한다. F5는 브라우저 상태를 다시 만들지만 서버 배열은 그대로일 수 있다. 프로세스를 다시 시작하면 모듈의 초기 배열로 돌아간다.
2. package.json, DB 클라이언트, 마이그레이션과 환경변수 이름을 확인한다. 기존 주문 DB가 있으면 재사용한다. 없다면 로컬 실습용으로 파일 기반 SQLite 등을 검토한다. 메모리 DB와 시작 시 초기화되는 파일은 피한다.
3. 테이블은 같은 구조의 행을 모은다. 기본 키는 각 행을 유일하게 식별한다. 주문 한 건에 여러 항목을 연결할 때 외래 키로 부모 주문을 참조한다. 아래는 설계 예시다.

```text
orders(id PK, name, phone, address, total_price, created_at, status)
order_items(id PK, order_id FK → orders.id, product_id, name, price, quantity)
```

Day 36에서는 최대 ID에 1을 더해 삭제된 3번이 재사용됐다. 기본 키는 현재 행의 중복을 막는다. 삭제 이력이 있는 ID의 재사용 여부는 채번 정책을 따로 확인한다. 주문과 항목은 한 트랜잭션에서 저장하고 응답에는 기존 Order 형태를 유지한다.

## 04 · CRUD 연결과 코딩테스트

`/api/admin/orders` · `/api/admin/orders/[id]`

| CRUD | HTTP | DB | API |
|---|---|---|---|
|Create|POST|INSERT|201|
|Read|GET|SELECT|200|
|Update|PATCH|UPDATE … WHERE id = ?|200|
|Delete|DELETE|DELETE … WHERE id = ?|204|

네 경로가 같은 DB를 사용하도록 한다. DB 접근은 서버에 두고 입력값은 바인딩한다. ID 기반 조회 함수를 구현한 뒤 선택 과제로 상태 변경 함수를 작성한다. 아래는 구현할 함수의 타입이다.

```typescript
type GetOrderById = (id: number) => Promise<Order | null>;
type UpdateOrderStatus = (id: number, status: OrderStatus) => Promise<Order | null>;
```

- ID는 양의 안전한 정수인지 Route에서 검사한다. 잘못된 값은 400, 유효하지만 행이 없으면 함수가 null을 반환하고 Route는 404로 처리한다.
- DB 연결 오류는 상위로 전달해 500으로 처리한다. 새 단건 GET 경로 없이도 함수 테스트와 기존 목록 GET으로 검증할 수 있다.

## 05 · 재시작 검증표

개발용 DB에서만 진행한다. 매번 서버를 Ctrl+C로 종료하고 같은 프로젝트에서 npm run dev로 다시 시작한다. 초기화 스크립트는 실행하지 않는다. 실제 결과는 실습 후 기록한다.

| 단계 | 기대 결과 | 실제 |
|---|---|---|
|POST D37-A|201, 응답 ID 기록|—|
|PATCH → 배송중|200, 같은 ID|—|
|재시작 → GET|상태, 항목, 금액 일치|—|
|DELETE D37-A|기록한 ID만 삭제, 204|—|
|재시작 → GET|대상 없음, 다른 주문 유지|—|

## 06 · 복습 문제와 산출물

F5 후에도 주문이 보였다. 영속성을 확인할 다음 행동은?

- A. React 상태 확인
- B. 서버 재시작 후 같은 ID의 변경값 조회
- C. 같은 주문 다시 등록

<details>
<summary>정답과 해설</summary>

**B.** 초기값에 없는 주문의 변경 상태를 비교해야 초기 데이터 재생성과 실제 저장을 구별할 수 있다.

</details>

제출물은 저장소 변경 요약, ID 조회 함수, 재시작 전후 결과표다. 연결 정보와 인증 쿠키는 기록에서 제외한다.