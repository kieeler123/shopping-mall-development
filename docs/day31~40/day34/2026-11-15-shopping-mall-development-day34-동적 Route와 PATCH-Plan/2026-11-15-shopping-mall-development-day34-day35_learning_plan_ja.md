# Day 35 学習計画 — POST APIと注文登録

**Next.js Shopping Mall · 2026-11-15 · 90–120 min**

## 学習目標
注文登録フォームの入力をJSON BodyとしてPOST APIに送信し、サーバー側で検証して新しい注文を作成する。

## 中心となる問い
> リクエスト本文はどのようにサーバーへ届き、どのように新規注文が作られるのか？

## GET / PATCH / POST

| Method | Purpose | Example |
|---|---|---|
| GET | Read | Fetch orders |
| PATCH | Update | Change shipping status |
| POST | Create | Register a new order |

**ヒント:** フロントエンドで検証してもサーバー側の検証は必須。SimpleOrderと管理者用Orderを混在させない。

## 学習ステップ

### Step 1. POSTとJSON Bodyを理解する (10 min)
GET/PATCH/POST、Content-Type、JSON.stringify()、request.json()
- File / tool: `Concepts`

### Step 2. CreateOrderInput型を設計する (15 min)
Orderと作成用入力型を分け、サーバー生成項目を確認
- File / tool: `types/order.ts`

### Step 3. POST APIを実装する (20 min)
本文の検証、合計金額、ID生成、保存、201応答
- File / tool: `app/api/admin/orders/route.ts`

### Step 4. Postmanでテストする (15 min)
正常・必須項目不足・不正JSONを検証
- File / tool: `Postman / API`

### Step 5. 注文登録フォームを実装する (25 min)
useState、fetch、読み込み・エラー・二重送信防止
- File / tool: `OrderCreateForm.tsx`

### Step 6. 一覧との連携と最終検証 (15 min)
POST後にGET一覧へ新しい注文を反映
- File / tool: `AdminOrdersPage / useOrders`

## Client request example

```tsx
const response = await fetch("/api/admin/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "김민수",
    phone: "010-1234-5678",
    address: "서울시 강남구",
    items: [{ productId: 1, name: "무선 키보드", price: 59000, quantity: 1 }],
  }),
});
```


## Server handler outline

```ts
export async function POST(request: Request) {
  const body: unknown = await request.json();
  // Validate input, calculate total, generate ID, save order, return 201.
}
```


## Target response (illustrative; not yet verified)

```json
{
  "success": true,
  "order": {
    "id": 3,
    "name": "김민수",
    "phone": "010-1234-5678",
    "address": "서울시 강남구",
    "items": [{"productId": 1, "name": "무선 키보드", "price": 59000, "quantity": 1}],
    "totalPrice": 59000,
    "createdAt": "2026-11-15",
    "status": "주문완료"
  }
}
```

## 検証基準

- [ ] 正常な注文 → 201 Created
- [ ] 氏名または住所がない → 400 Bad Request
- [ ] 数量が0以下 → 400 Bad Request
- [ ] 不正なJSON → 400 Bad Request
- [ ] 登録後GET → 新しい注文を確認
- [ ] 二重送信を防止

## 実習上の注意
現在のadminOrdersはメモリ配列のため、サーバー再起動後のデータ保持は保証されない。まずAPIとフォームの接続を学ぶ。
