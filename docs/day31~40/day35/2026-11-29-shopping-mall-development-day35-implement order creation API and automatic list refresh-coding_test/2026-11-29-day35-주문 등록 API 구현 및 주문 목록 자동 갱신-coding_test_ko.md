# Day 35 — 코딩 테스트

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

주문 등록 요청을 작성하고 성공 시 목록을 재조회하라. 실패 시 목록을 유지하고 오류를 표시하며 중복 제출을 방지한다.

힌트: response.ok 확인 이후에만 refetch를 호출한다. 등록과 재조회 오류는 분리한다.

검증: 정상 201, 누락·잘못된 JSON·수량 0은 400, 후속 GET에 신규 주문 포함, 중복 클릭 방지, KST 날짜 경계 확인. 아래 코드는 학습 예시이며 실행 결과가 아니다.


```tsx
async function submit(input: CreateOrderInput) {
  // TODO: POST, check response, refresh
}
```

<details>
<summary>모범 답안 및 해설</summary>


```tsx
const input: CreateOrderInput = {
  name: "김민수", phone: "010-1234-5678", address: "서울",
  items: [{ productId: 1, name: "Keyboard", price: 59000, quantity: 2 }],
};
const response = await fetch("/api/admin/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(input),
});
if (!response.ok) throw new Error(`POST failed: ${response.status}`);
await refetch();
```

팁: Network 탭에서 POST와 후속 GET을 각각 확인한다. POST 성공 후 GET 실패는 등록 실패로 오인하지 않는다.

</details>

## 1. refetch TS2339의 원인은?

<details>
<summary>모범 답안 및 해설</summary>

useOrders 반환 타입에 refetch가 없었다. 조회 함수를 노출하고 반환해야 한다.

</details>

## 2. POST 성공 후 목록이 그대로라면?

<details>
<summary>모범 답안 및 해설</summary>

서버 저장과 React 상태는 별개다. GET 재조회 또는 성공 응답으로 상태를 갱신한다.

</details>

## 3. useRef와 disabled의 역할은?

<details>
<summary>모범 답안 및 해설</summary>

즉시 중복 호출을 차단하고 사용자에게 요청 중 상태를 표시한다.

</details>

## 4. UTC와 KST의 차이는?

<details>
<summary>모범 답안 및 해설</summary>

KST는 UTC+9다. UTC 날짜를 잘라 쓰면 한국 날짜와 다를 수 있다.

</details>

## 5. 기존 주문 날짜가 안 바뀌는 이유는?

<details>
<summary>모범 답안 및 해설</summary>

이미 저장된 문자열이므로 생성 로직 수정은 새 주문에만 적용된다.

</details>

