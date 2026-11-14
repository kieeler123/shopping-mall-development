# Day 34 学習計画 — 動的ルートとPATCH

**Next.js Shopping Mall · 2026-11-15 · 約90〜120分**

## 学習目標
動的セグメント `[id]` から注文IDを取得し、PATCH APIで注文ステータスを変更して、管理画面とサーバーの状態を同期する。

## 中心となる問い
> `/api/orders/123` の `123` をサーバーはどのように受け取り、検証して更新するのか？

## 重要概念
| 概念 | 役割 | 例 |
|---|---|---|
| Dynamic Route | URLの一部を変数として扱う | `app/api/admin/orders/[id]/route.ts` |
| URL Parameter | 対象注文を識別する | `params.id` |
| PATCH | 既存データの一部を更新する | `status` |
| Validation | ID・JSON・ステータスを検証 | 400 / 404 |
| UI Synchronization | サーバーの応答をReactに反映 | `setOrders()` |

**ヒント:** 管理用の `Order` と公開デモ用の `SimpleOrder` は別のデータモデル。APIとステータスを混在させない。

## 学習ステップ

### Step 1. 動的ルートとURLパラメータ（15分）
- `[id]` とURLの対応を理解する
- `context.params` からIDを取得する
- 対象: `app/api/admin/orders/[id]/route.ts`

### Step 2. PATCH APIの入力検証（20分）
- 正の整数IDを確認する
- 存在しない注文には404を返す
- JSONと許可された `OrderStatus` を確認する
- 対象: `types/order.ts`, `lib/adminOrderStore.ts`

### Step 3. 管理者PATCH APIの実装（20分）
- `adminOrders` から注文を検索
- ステータスを変更し、更新済み注文を返す
- 対象: `app/api/admin/orders/[id]/route.ts`

### Step 4. API単体テスト（15分）
- 正常更新と不正ID・未登録ID・不正ステータスを確認
- ツール: Postman / DevTools

### Step 5. useOrdersとPATCHの接続（20分）
- `/api/admin/orders/${id}` にPATCHを送信
- 応答に基づき `setOrders()` を更新
- 一覧取得エラーと更新エラーを分離
- 対象: `useOrders.ts`

### Step 6. ローディングと重複リクエスト防止（15分）
- 更新中はセレクトを無効化
- `isUpdating` と `updatingOrderId` を接続
- `useRef` によるロックを `finally` で解除
- 対象: `OrderCard.tsx`, `AdminOrdersPage`

## 動的ルートのコード例
```ts
const { id } = await context.params;
const orderId = Number(id);
if (!Number.isInteger(orderId) || orderId <= 0) {
  return NextResponse.json({ error: "無効な注文IDです。" }, { status: 400 });
}
```

## PATCHリクエスト例
```ts
const response = await fetch(`/api/admin/orders/${id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status }),
});
if (!response.ok) throw new Error(`更新失敗: ${response.status}`);
const updatedOrder: Order = await response.json();
setOrders((prev) => prev.map((order) =>
  order.id === updatedOrder.id ? updatedOrder : order
));
```

## 応答形式の例
```json
{
  "id": 1,
  "name": "김철수",
  "phone": "010-1234-5678",
  "address": "서울시 강남구",
  "items": [{ "productId": 1, "name": "무선 키보드", "price": 59000, "quantity": 1 }],
  "totalPrice": 59000,
  "createdAt": "2026-11-15",
  "status": "배송중"
}
```
これは応答形式の例であり、このステータスへの実際の更新結果を示すものではない。

## テストチェックリスト
- [ ] 既存注文のPATCHが成功する
- [ ] 不正IDに400を返す
- [ ] 存在しないIDに404を返す
- [ ] 許可されないステータスに400を返す
- [ ] 更新結果が管理画面に反映される
- [ ] 更新中の表示と重複送信防止が動作する

## 学習記録と確認状況
- **確認済み:** 管理者GET APIが2件の注文を返した画面を確認。
- **報告済み:** 管理者PATCH APIのテスト成功。
- **実装を学習:** `useOrders.ts` のPATCH接続、`OrderCard` のローディング表示、`useRef` ロック。
- **追加確認が必要:** ブラウザーでのローディング表示・連続操作の防止、各エラー応答。
- **注意:** メモリ上の配列は永続化されない。管理者認証も別途必要。

## 完了条件
動的IDを取得・検証し、PATCH結果をReactの注文一覧に反映できる。

**ヒント:** API単体のテストを先に済ませてからUIを接続すると、原因の切り分けが容易になる。
