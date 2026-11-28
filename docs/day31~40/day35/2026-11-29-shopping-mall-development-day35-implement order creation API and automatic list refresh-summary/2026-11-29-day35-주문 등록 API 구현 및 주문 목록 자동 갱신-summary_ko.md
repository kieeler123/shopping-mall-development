# Day 35 — 총정리

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

주문 등록 폼에서 POST 요청을 보내고 서버 검증과 저장을 거쳐 관리자 목록을 갱신한다.

## HTTP와 JSON

GET은 조회, PATCH는 수정, POST는 생성이다. JSON.stringify는 객체를 문자열로 변환하고 request.json()은 본문을 파싱한다. 정상 생성은 201, 잘못된 입력은 400으로 처리한다.

## 타입과 검증

CreateOrderInput은 Order에서 name, phone, address, items를 Pick한다. id, totalPrice, createdAt, status는 서버가 결정한다. unknown을 검증하고 빈 문자열, 빈 상품 배열, 0 이하 또는 정수가 아닌 수량을 거부한다. 타입 선언은 런타임 검증이 아니다.

## 서버와 폼

서버는 reduce로 price × quantity 합계를 계산하고 새 ID를 부여한다. 폼은 useState로 입력을 관리하고 preventDefault, response.ok, try/catch/finally, useRef 잠금으로 실패와 중복 제출을 처리한다.

## 목록 동기화

기존 useOrders는 useEffect 내부에 loadOrders가 있고 반환 객체에 refetch가 없었다. 외부에서 호출 가능한 조회 함수로 분리하고 반환 객체에 refetch를 노출하는 방식으로 학습했다. POST 성공 후 다시 GET하고 data.orders를 저장한다. 조회 실패와 등록 실패를 구분한다.

## UTC와 KST

toISOString()은 UTC 기준이다. KST는 UTC+9이며 한국 자정 직후 UTC 날짜는 전날일 수 있다. Asia/Seoul로 새 날짜를 생성해도 기존에 저장한 createdAt 문자열은 자동 변경되지 않는다.

## 실무 주의

메모리 저장소는 영속적이지 않다. 실제 서비스는 상품 ID로 서버 가격을 조회하고 관리자 권한, DB, 동시성, 중복 요청 방지를 설계해야 한다.


```tsx
type CreateOrderInput = Pick<Order, "name" | "phone" | "address" | "items">;
```


```tsx
const parts = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
}).formatToParts(new Date());
const get = (type: string) => parts.find(p => p.type === type)?.value;
const createdAt = `${get("year")}-${get("month")}-${get("day")}`;
```

팁: Network 탭에서 POST와 후속 GET을 각각 확인한다. POST 성공 후 GET 실패는 등록 실패로 오인하지 않는다.
