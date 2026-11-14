# Day 34 — 問題・解答

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 1. なぜGET結果をsetOrders(data)に直接渡せない？

<details>
<summary>정답 및 해설 / Answer</summary>

dataは配列ではなく{success,count,orders}だから。

setOrders(data.orders)とし、配列を検証する。

</details>

## 2. PATCHが更新後のOrderを直接返す理由は？

<details>
<summary>정답 및 해설 / Answer</summary>

クライアントがawait response.json()をOrderとして扱うため。

API契約を一致させる。

</details>

## 3. SimpleOrderをOrderに代入できない理由は？

<details>
<summary>정답 및 해설 / Answer</summary>

氏名・電話番号・住所・itemsなどが不足するため。

検索用と管理用で型を分ける。

</details>

## 4. エイリアス@/にパッケージのインストールは必要？

<details>
<summary>정답 및 해설 / Answer</summary>

不要。tsconfig.jsonのpathsを設定する。

@/* → ./*はプロジェクトルートを指す。

</details>

## 5. 重複PATCHとエラー時の一覧消失を防ぐ方法は？

<details>
<summary>정답 및 해설 / Answer</summary>

useRefロック・disabled・updateErrorの分離。

取得エラーと更新エラーを別々に管理する。

</details>
