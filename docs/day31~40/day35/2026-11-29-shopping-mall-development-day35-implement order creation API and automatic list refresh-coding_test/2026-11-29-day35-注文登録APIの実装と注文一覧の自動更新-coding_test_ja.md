# Day 35 — コーディングテスト

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

注文登録リクエストを書き、成功時に一覧を再取得する。失敗時は一覧を維持してエラーを表示し、二重送信を防ぐ。

ヒント：response.okの確認後にrefetchを呼ぶ。登録と再取得のエラーを分ける。

確認項目：正常201、必須項目不足・不正JSON・数量0は400、GETに新規注文、二重クリック防止、KSTの日付境界。以下は学習例であり実行結果ではない。


```tsx
async function submit(input: CreateOrderInput) {
  // TODO: POST, check response, refresh
}
```

<details>
<summary>模範解答と解説</summary>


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

ヒント：NetworkでPOSTと後続GETを別々に確認する。登録成功後の再取得失敗を登録失敗と混同しない。

</details>

## 1. refetchのTS2339の原因は？

<details>
<summary>模範解答と解説</summary>

Hookの戻り値にrefetchがなかった。再利用可能な取得関数を返す。

</details>

## 2. POST後も一覧が古い理由は？

<details>
<summary>模範解答と解説</summary>

サーバーとReact stateは別。GETで再取得するか成功レスポンスで更新する。

</details>

## 3. useRefとdisabledの役割は？

<details>
<summary>模範解答と解説</summary>

重複呼び出しを即時に防ぎ、処理中の状態を表示する。

</details>

## 4. UTCとKSTの違いは？

<details>
<summary>模範解答と解説</summary>

KSTはUTC+9。UTCの日付部分だけでは韓国の日付と異なることがある。

</details>

## 5. 既存注文の日付が変わらない理由は？

<details>
<summary>模範解答と解説</summary>

保存済み文字列は生成ロジックを変更しても書き換わらない。

</details>

