# Day 34 — 문제답변

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 1. 왜 GET 응답을 바로 setOrders(data) 하면 안 되는가?

<details>
<summary>정답 및 해설 / Answer</summary>

GET 응답은 배열이 아닌 {success,count,orders} 객체이므로 setOrders(data.orders)를 사용한다.

응답 형태가 Order[]와 다르다. 배열 여부 검증을 먼저 수행한다.

</details>

## 2. PATCH의 성공 응답을 Order 객체로 직접 반환한 이유는?

<details>
<summary>정답 및 해설 / Answer</summary>

useOrders의 const updatedOrder: Order = await response.json()과 일치시키기 위해서다.

서버와 클라이언트의 응답 계약을 일관되게 유지한다.

</details>

## 3. SimpleOrder를 Order 상태에 저장하면 왜 타입 오류가 나는가?

<details>
<summary>정답 및 해설 / Answer</summary>

SimpleOrder에는 name,phone,address,items,totalPrice,createdAt 등이 없기 때문이다.

일반 주문 검색에는 SimpleOrder, 관리자 상세 카드에는 Order를 사용한다.

</details>

## 4. 경로 별칭 @/를 쓰기 위해 패키지를 설치해야 하는가?

<details>
<summary>정답 및 해설 / Answer</summary>

아니다. tsconfig.json의 paths 설정으로 해결한다.

@/* → ./*라면 @/lib/orders는 프로젝트 루트의 lib/orders를 뜻한다.

</details>

## 5. 중복 PATCH와 실패 시 UI 사라짐을 어떻게 방지했는가?

<details>
<summary>정답 및 해설 / Answer</summary>

useRef 잠금과 disabled를 사용하고, 조회 error와 변경 updateError를 분리한다.

변경 실패 시 목록을 숨기지 않고 오류만 표시한다.

</details>
