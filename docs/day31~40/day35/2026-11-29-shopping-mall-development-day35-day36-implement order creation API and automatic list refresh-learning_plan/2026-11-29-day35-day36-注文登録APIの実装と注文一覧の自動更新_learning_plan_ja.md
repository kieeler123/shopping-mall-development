# Day 36 学習計画 — DELETEと注文削除

> Next.js Shopping Mall · React · TypeScript · 90–110分

## 学習目標

削除ボタン・確認・API・一覧更新を連携し、選択した注文だけを削除する。削除に失敗した場合は既存の一覧を維持し、エラーを表示する。

## 重要な問い

削除に失敗した場合、UIはどのように動作すべきか？

## 学習範囲

DELETE、動的ルートのID、対象の存在確認、失敗処理、重複リクエスト防止、成功後の一覧更新。DBの永続化と実際の決済済み注文の削除ポリシーは別の課題とする。

## 学習スケジュール

| ステップ         | 時間 | 実習                                             |
|------------------|-----:|--------------------------------------------------|
| 1\. Day 35の復習 | 10分 | POST、refetch、response.ok                       |
| 2\. DELETEの概念 | 10分 | ID、200/204、400、404                            |
| 3\. DELETE API   | 20分 | \[id\]/route.ts、ID検証、共有ストアから削除      |
| 4\. Postman      | 15分 | 正常、無効なID、存在しないID、後続GET            |
| 5\. useOrders    | 20分 | deleteOrder、deleteError、ロック、成功時のfilter |
| 6\. UI連携       | 15分 | 削除ボタン、確認、disabled、エラー表示           |
| 7\. 最終検証     | 10分 | 成功・失敗・キャンセル・連続クリック             |

## プロジェクトへの組み込み

`app/api/admin/orders/[id]/route.ts` の既存PATCHを維持し、DELETEを追加する。実際のパスとストアのexportはプロジェクトで確認する。`useOrders` は削除リクエストと状態管理、`OrderCard` は確認とボタン、管理ページはエラー表示とpropsの受け渡しを担当する。

## サーバー設計（学習用API契約）

- `DELETE /api/admin/orders/3` — リクエスト本文なしでIDから対象を特定する。
- `await context.params` でIDを取得し、正の安全な整数か確認する。
- 無効なIDは400、存在しない注文は404、成功は204（本文なし）。
- GET/PATCH/POSTと同じストアから対象だけを削除する。

## クライアントの主要コード（学習用の部分例）

``` tsx
const response = await fetch(`/api/admin/orders/${id}`, {
  method: "DELETE",
});
if (!response.ok) {
  throw new Error(`削除失敗: ${response.status}`);
}
setOrders(prev => prev.filter(order => order.id !== id));
```

204レスポンスに対して `response.json()` は呼び出さない。実際のHookにはtry/catch/finally、deleteError、deletingOrderId、useRefロックを追加し、PATCHとDELETEが同じ注文を同時に変更しないよう調整する。進行中のGETの古いレスポンスによって削除済み注文が復活しないよう、リクエストの順序も確認する。filterの代わりに成功後のrefetchも利用できる。

## 検証基準

- [ ] 確認をキャンセルした場合はDELETEを送信しない
- [ ] 正常削除時は選択した注文だけが消える
- [ ] 後続GETにも削除済み注文が存在しない
- [ ] 無効なID → 400
- [ ] 存在しないID → 404
- [ ] 失敗時は既存一覧を維持し、エラーを表示
- [ ] 処理中の連続クリックを防ぎ、finallyでロック解除
- [ ] 既存POST/PATCH機能を維持

**ヒント:** NetworkでDELETEレスポンスと後続GETを確認する。ネットワークエラーでもサーバー側では削除が完了している可能性があるため、再取得して実際の状態を確認する。本番サービスでは物理削除よりも注文キャンセル、論理削除、監査ログが適切な場合がある。

## 成果物

成功時のみ一覧を更新するdeleteOrder関数、削除確認UI、失敗表示、テスト記録。Day 36の実習はまだ開始しておらず、以上は学習計画である。
