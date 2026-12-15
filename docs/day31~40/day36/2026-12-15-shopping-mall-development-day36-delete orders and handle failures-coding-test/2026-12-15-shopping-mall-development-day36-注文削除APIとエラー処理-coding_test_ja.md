# Day 36 · 注文削除APIとエラー処理 / 実装課題

2026-12-15 · Next.js / React / TypeScript

## 01 · 安全な注文削除 / 15–20分

React Hook 内の関数本体を完成させる。ロック中は送信せず false を返す。取得後は前のエラーを消し ID を表示する。DELETE 成功時のみ一覧を変更し true を返す。失敗時はエラーを記録し false を返す。自分が取得したロックは必ず解放する。


```typescript
type Order = { id: number; name: string; totalPrice: number };
const [orders, setOrders] = useState<Order[]>([
  {id: 1, name: "A", totalPrice: 59000},
  {id: 2, name: "B", totalPrice: 35000},
  {id: 3, name: "C", totalPrice: 159000},
]);
const [deleteError, setDeleteError] = useState<string | null>(null);
const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);
const deleteLockRef = useRef(false);
const deleteOrder = async (id: number): Promise<boolean> => {
  // TODO
};
```


## 02 · 段階別ヒント

1. ロック確認は try の前に置く。拒否した呼び出しで別の処理のロックを解除しない。
2. 先にステータスを確認する。204 の本文は空。
3. ID が異なる要素を残し、共通の後処理を分ける。

## 03 · 想定テスト / 初期 ID 1, 2, 3

| DELETE #3 | return | IDs | lock |
|---|---|---|---|
|204|true|1, 2|false|
|400 / 404 / 500|false|1, 2, 3|false|
|Offline|false|1, 2, 3|false|
|locked|false|1, 2, 3|true|

## 04 · 提出記録と部分点

### 1 · 50 / 100


```typescript
const response = await fetch(`/api/admin/orders/${id}`,method:"DELETE")
if(!response.ok){throw new Error("주문 삭제 실패")}
setOrders((prevOrders)=>prevOrders.filter((order)=>order.id!==id))
return true;
```


オプションの波括弧が欠けていた。ok と filter は正しく、例外処理とロックが未実装だった。

### 2 · 70 / 100


```typescript
if(deleteLockRef.current) return false
deleteLockRef.current=true
setDeleteError(null)
setDeletingOrder(id)
try {
  const response = await fetch(`/api/admin/orders/${id}`,{method:"DELETE"})
  setOrders((prevOrders)=>prevOrders.filter(order)=>order.id!==id)
  return true
} catch(error) {
  setDeleteError(error instanceof Error?error.message:"알수없는 오류 발생")
  return false
} finally {
  deleteLockRef.current = false
  setDeletingOrderId(null)
}
```


setDeletingOrderId に直し、ok の確認を戻す。矢印関数全体を filter の括弧に入れる。両方とも実行前に構文修正が必要で、点数は手動評価。

| 項目 | 配点 | 初回 | 再試 |
|---|---:|---:|---:|
|TypeScript|5|5|5|
|Lock|10|0|10|
|State|10|0|5|
|DELETE|15|10|15|
|response.ok|15|10|0|
|204|10|10|10|
|filter|15|15|5|
|catch|10|0|10|
|finally|10|0|10|
|Σ|100|50|70|

<details>
<summary>解答例と解説</summary>

```typescript
const deleteOrder = async (id: number): Promise<boolean> => {
  if (deleteLockRef.current) return false;
  deleteLockRef.current = true;
  setDeleteError(null);
  setDeletingOrderId(id);
  try {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("주문 삭제 실패");
    setOrders(prev => prev.filter(order => order.id !== id));
    return true;
  } catch (error: unknown) {
    setDeleteError(error instanceof Error ? error.message : "알 수 없는 오류 발생");
    return false;
  } finally {
    deleteLockRef.current = false;
    setDeletingOrderId(null);
  }
};
```

演習は専用ロックを使う。実装では PATCH と共有し更新世代を進める。throw が filter を防ぎ、finally は戻り値を渡す前に解除する。

</details>
