# Day 36 · 주문 삭제 API와 실패 처리 / 문제·정답

2026-12-15 · Next.js / React / TypeScript

## Q01 · POST가 400인데 성공 로그가 찍힌 이유는?

<details>
<summary>정답과 해설</summary>

Q1 B → B. fetch는 HTTP 응답을 받으면 400에서도 이행될 수 있다. ok 검사 없이 refetch까지 성공하면 다음 로그가 실행된다.

</details>

## Q02 · 500에서 주문이 사라지는 버그를 어떻게 고칠까?

<details>
<summary>정답과 해설</summary>

Q2 C → C. setOrders를 fetch 바로 다음에 두어도 500에서는 실행된다. !response.ok에서 throw한 뒤에만 filter에 도달하도록 배치한다.

</details>

## Q03 · 204를 파싱하면 왜 잠금까지 남을까?

<details>
<summary>정답과 해설</summary>

Q3 D → C. 빈 본문은 {}가 아니다. 파싱이 실패하면 try 아래쪽의 화면 갱신과 잠금 해제를 건너뛴다. 파싱을 생략하고 finally에서 해제한다.

</details>

## Q04 · B 다음에 파싱하는 실험의 출력은?

<details>
<summary>정답과 해설</summary>

Q3-R A → B. A B D E F. 예외가 C를 건너뛰고 D로 간다. E는 공통 정리, F는 처리 후 다음 문장이다. 파싱을 빼면 A B C E F다.

</details>

## Q05 · 두 실험에서 Promise가 모두 fulfilled인 이유는?

<details>
<summary>정답과 해설</summary>

내부 파싱 거부를 catch에서 처리했고 다시 던지지 않았다. 명시적 반환값이 없어 undefined가 된다.

</details>

## Q06 · 빈 POST와 {}는 어디서 실패할까?

<details>
<summary>정답과 해설</summary>

빈 본문은 request.json() 단계에서 실제 400이었다. {}는 파싱 후 필수값 검사에서 400이 예상된다.

</details>

## Q07 · abc와 999의 응답이 왜 다를까?

<details>
<summary>정답과 해설</summary>

abc는 NaN이라 검색 전에 400으로 종료한다. 999는 검사를 통과하지만 findIndex 결과가 -1이라 404다.

</details>

## Q08 · if (!index)가 위험한 이유는?

<details>
<summary>정답과 해설</summary>

0은 falsy이고 -1은 truthy다. 첫 요소를 보호하려다 없는 ID 요청으로 마지막 요소를 삭제할 수 있다. index === -1로 비교한다.

</details>

## Q09 · 취소 후 어디를 확인할까?

<details>
<summary>정답과 해설</summary>

카드와 Network를 함께 확인한다. 취소 후 3번 카드가 유지되고 Fetch/XHR가 비어 있어야 조기 반환을 검증할 수 있다.

</details>

## Q10 · 204 다음 404도 멱등적인가?

<details>
<summary>정답과 해설</summary>

중간에 재등록이 없다면 두 요청 후 모두 대상은 없다. ID를 재사용하면 다음 요청의 대상이 바뀔 수 있다.

</details>

## Q11 · Offline과 500은 어디에서 갈라질까?

<details>
<summary>정답과 해설</summary>

Offline은 fetch에서 거부되며 500은 응답을 받은 뒤 직접 throw한다. 둘 다 catch에서 오류를 저장하고 finally에서 잠금을 푼다.

</details>

## Q12 · 3G 화면만으로 중복 방지 검증이 끝났을까?

<details>
<summary>정답과 해설</summary>

비활성화와 pending 한 건만 확인했다. 새 테스트 주문으로 기록을 비우고 대기 중 재클릭한 뒤 완료까지 DELETE가 한 건인지 센다.

</details>

## Q13 · 취소된 GET 한 건은 장애인가?

<details>
<summary>정답과 해설</summary>

후속 200과 목록을 확인했다. cleanup의 abort와 개발 환경의 Effect 재실행이 가능한 설명이지만 원인은 확정하지 않았다.

</details>

## Q14 · 삭제한 카드가 오래된 GET 때문에 돌아오면?

<details>
<summary>정답과 해설</summary>

requestId로 최신 조회를 고르고 변경 전후 버전이 다르면 다시 읽는다. 캐시 비활성화만으로 응답 순서가 보장되지는 않는다.

</details>
