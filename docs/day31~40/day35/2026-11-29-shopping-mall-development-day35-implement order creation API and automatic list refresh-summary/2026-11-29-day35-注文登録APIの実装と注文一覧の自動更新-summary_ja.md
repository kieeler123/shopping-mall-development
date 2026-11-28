# Day 35 — 総まとめ

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

注文登録フォームからPOSTを送信し、サーバーで検証・保存した後、管理画面の一覧を更新する。

## HTTPとJSON

GETは取得、PATCHは更新、POSTは作成。JSON.stringifyでオブジェクトを文字列化し、request.json()で解析する。正常作成は201、不正入力は400。

## 型と検証

CreateOrderInputはOrderからname、phone、address、itemsをPickする。id、totalPrice、createdAt、statusはサーバーで決定する。unknownを検証し、空文字、空の商品配列、正の整数でない数量を拒否する。型宣言だけでは実行時検証にならない。

## サーバーとフォーム

reduceで合計金額を計算し、IDを付与する。useStateで入力を管理し、preventDefault、response.ok、try/catch/finally、useRefのロックで失敗と二重送信に対応する。

## 一覧の同期

提示されたuseOrdersではloadOrdersがuseEffect内にあり、戻り値にrefetchがなかった。取得関数を再利用可能にしてrefetchを公開する設計を学んだ。POST成功後にGETし、data.ordersを保存する。登録エラーと再取得エラーを分ける。

## UTCとKST

toISOString()はUTC基準。KSTはUTC+9で、韓国の午前0時直後はUTCの日付が前日になることがある。Asia/Seoulで新規日付を生成しても保存済みcreatedAtは変わらない。

## 実務上の注意

メモリ保存は永続的ではない。本番では商品IDから価格を取得し、管理者権限、DB、同時実行、重複リクエスト対策が必要。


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

ヒント：NetworkでPOSTと後続GETを別々に確認する。登録成功後の再取得失敗を登録失敗と混同しない。
