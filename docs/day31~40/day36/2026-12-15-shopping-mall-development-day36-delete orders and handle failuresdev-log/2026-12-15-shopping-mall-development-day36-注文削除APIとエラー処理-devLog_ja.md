# Day 36 · 注文削除APIとエラー処理 / 開発日誌

2026-12-15 · Next.js / React / TypeScript

## 01 · 今日の作業

Day 35 の登録と再取得を土台に、管理画面の注文削除を接続した。失敗時に対象が残り、操作を再開できるかを重点的に見た。

## 02 · ファイル別の変更範囲

- `app/api/admin/orders/[id]/route.ts` — PATCH を維持し DELETE を追加
- `hooks/useOrders.ts` — 共通ロック、削除状態、古い取得結果への対策
- `components/OrderCard.tsx` — 確認ダイアログと操作の無効化
- `page.tsx` — props の受け渡しとエラー表示の追加
- `lib/adminOrderStore.ts` · `app/api/admin/orders/route.ts` — 配列と採番を確認。変更記録なし

## 03 · Postman 手動検証

| # | HTTP | 結果 |
|---|---|---|
|01|GET|2 件、初回のステータス未確認|
|+|POST ∅|400 · JSON 解析失敗|
|02|POST|201 · #3 · 190,000 KRW · 40 ms|
|03|DELETE /abc|400 · 32.66 s|
|04|DELETE /999|404 · 139 ms|
|05|DELETE /3|204 · 25 ms|
|06|GET|200 · count 2 · 275 ms|
|07|DELETE /3|404 · 23 ms|
|08|POST|201 · #3 · 16 ms|
|09|PATCH /3|200 · 배송중 · 159,000 KRW · 28 ms|

最初は raw 欄が空だった。JSON を入力すると 89,000 × 2 + 12,000 = 190,000 ウォンになった。再登録後の PATCH で 129,000 + 15,000 × 2 = 159,000 ウォンも確認。初回 DELETE の遅延原因と TEST 02 の自動検査 4/5 の失敗項目は未確認。

## 04 · ブラウザー検証 7/8 完了

1. フォームとカードを表示。取得のキャンセルと 200 を確認。
2. キャンセル後も #3 が残り、通信は 0 件。
3. 確認後は 204 が 1 件。再読み込みせず #3 が消えた。
4. F5 後に GET 200、#3 は非表示。
5. 一部確認。3G で pending 1 件と無効化を確認。連打時の件数は未確認。
6. Offline で #2 を維持。登録と削除に個別の Failed to fetch が出た。
7. 削除後に POST 201 と GET 200 が続いた。
8. 復旧後 #2 の PATCH は 200。準備中から配送中に変更。

## 05 · 修正記録と振り返り

ページが deleteError を受け取らず、Hook のエラーが見えなかった。分割代入に追加し登録フォームの下に表示した。


```typescript
const { deleteError, deleteOrder, deletingOrderId } = useOrders();
// JSX
{deleteError && <p role="alert">삭제 오류: {deleteError}</p>}
```


選択問題は B/B、C/C、D/C で 2/3。再挑戦 A/B の後に JSON 解析の有無を比較した。実装は 50 → 70 点。再試ではロックと finally を書けたが初回にできた ok と filter を落とした。次回は失敗経路を先に書き、白紙から実装する。

## 06 · Git

```text
feat(orders): 管理画面に注文削除とエラー処理を追加

動的ルートで ID を検証し、削除成功時に 204 を返す。
削除確認と共通ロックを導入し、成功後に一覧を更新する。
失敗時は一覧を維持し、エラーを表示する。

docs(orders): Day 36 の削除検証と 204 解析の誤答を記録
```
