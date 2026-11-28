# Day 35 — 문제·정답

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

## 1. POST에서 JSON.stringify가 필요한 이유는?

<details>
<summary>모범 답안 및 해설</summary>

객체를 JSON 문자열로 전송하기 위해서다. 서버는 request.json()으로 파싱한다.

</details>

## 2. CreateOrderInput에 id를 넣지 않는 이유는?

<details>
<summary>모범 답안 및 해설</summary>

서버가 식별자와 생성 시각, 상태, 합계를 결정하기 때문이다.

</details>

## 3. TypeScript 타입만으로 잘못된 요청을 막을 수 있는가?

<details>
<summary>모범 답안 및 해설</summary>

아니다. 외부 입력은 런타임에 검증한다.

</details>

## 4. 수량 0이나 문자열 "2"는?

<details>
<summary>모범 답안 및 해설</summary>

서버에서 양의 정수 number인지 검사하여 400으로 거부한다.

</details>

## 5. response.ok를 확인하는 이유는?

<details>
<summary>모범 답안 및 해설</summary>

fetch는 HTTP 400이나 500만으로 reject되지 않는다.

</details>

## 6. refetch TS2339의 원인은?

<details>
<summary>모범 답안 및 해설</summary>

useOrders 반환 타입에 refetch가 없었다. 조회 함수를 노출하고 반환해야 한다.

</details>

## 7. POST 성공 후 목록이 그대로라면?

<details>
<summary>모범 답안 및 해설</summary>

서버 저장과 React 상태는 별개다. GET 재조회 또는 성공 응답으로 상태를 갱신한다.

</details>

## 8. useRef와 disabled의 역할은?

<details>
<summary>모범 답안 및 해설</summary>

즉시 중복 호출을 차단하고 사용자에게 요청 중 상태를 표시한다.

</details>

## 9. UTC와 KST의 차이는?

<details>
<summary>모범 답안 및 해설</summary>

KST는 UTC+9다. UTC 날짜를 잘라 쓰면 한국 날짜와 다를 수 있다.

</details>

## 10. 기존 주문 날짜가 안 바뀌는 이유는?

<details>
<summary>모범 답안 및 해설</summary>

이미 저장된 문자열이므로 생성 로직 수정은 새 주문에만 적용된다.

</details>

