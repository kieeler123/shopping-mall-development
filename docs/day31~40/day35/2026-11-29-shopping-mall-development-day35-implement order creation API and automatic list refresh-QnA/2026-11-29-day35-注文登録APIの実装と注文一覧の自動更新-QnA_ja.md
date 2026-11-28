# Day 35 — 問題・解答

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

## 1. POSTでJSON.stringifyが必要な理由は？

<details>
<summary>模範解答と解説</summary>

オブジェクトをJSON文字列に変換し、サーバーのrequest.json()で解析するため。

</details>

## 2. CreateOrderInputにidを含めない理由は？

<details>
<summary>模範解答と解説</summary>

識別子、日時、状態、合計はサーバーで決めるため。

</details>

## 3. TypeScriptの型だけで外部入力を検証できる？

<details>
<summary>模範解答と解説</summary>

できない。実行時検証が必要。

</details>

## 4. 数量0や文字列"2"は？

<details>
<summary>模範解答と解説</summary>

正の整数numberではないため400で拒否する。

</details>

## 5. response.okを確認する理由は？

<details>
<summary>模範解答と解説</summary>

fetchはHTTP 400や500だけではrejectしない。

</details>

## 6. refetchのTS2339の原因は？

<details>
<summary>模範解答と解説</summary>

Hookの戻り値にrefetchがなかった。再利用可能な取得関数を返す。

</details>

## 7. POST後も一覧が古い理由は？

<details>
<summary>模範解答と解説</summary>

サーバーとReact stateは別。GETで再取得するか成功レスポンスで更新する。

</details>

## 8. useRefとdisabledの役割は？

<details>
<summary>模範解答と解説</summary>

重複呼び出しを即時に防ぎ、処理中の状態を表示する。

</details>

## 9. UTCとKSTの違いは？

<details>
<summary>模範解答と解説</summary>

KSTはUTC+9。UTCの日付部分だけでは韓国の日付と異なることがある。

</details>

## 10. 既存注文の日付が変わらない理由は？

<details>
<summary>模範解答と解説</summary>

保存済み文字列は生成ロジックを変更しても書き換わらない。

</details>

