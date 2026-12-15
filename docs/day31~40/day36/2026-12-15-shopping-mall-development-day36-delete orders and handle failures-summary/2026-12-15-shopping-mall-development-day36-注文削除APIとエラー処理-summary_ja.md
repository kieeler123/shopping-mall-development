# Day 36 · 注文削除APIとエラー処理 / 総まとめ

2026-12-15 · Next.js / React / TypeScript

## 01 · 学習目標

削除を取り消したら送信しない。失敗時は一覧を保ち、再試行できるようにする。成功時は選択したカードだけを消す。この基準で API と画面を別々に確認した。

## 02 · Day 33–36 のデータフロー

| Day | HTTP | API | React |
|---|---|---|---|
|33|GET|200 · orders|loadOrders → setOrders|
|34|PATCH /[id]|200 · Order|map|
|35|POST|201 · order|refetch → GET|
|36|DELETE /[id]|204 · ∅|filter|

POST 後はサーバーで採番した ID と計算済みの金額を再取得する。DELETE では対象 ID が分かっているため、204 を確認してその ID だけを除く。実際の画面では 57 ms の通信が 1 件だけ記録された。

## 03 · サーバー実装の再構成

`app/api/admin/orders/[id]/route.ts` · NextRequest / NextResponse · `@/lib/adminOrderStore`


```typescript
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { success: false, error: "올바른 주문 ID를 입력하세요." },
      { status: 400 },
    );
  }
  const index = adminOrders.findIndex(item => item.id === orderId);
  if (index === -1) {
    return NextResponse.json(
      { success: false, error: "주문을 찾을 수 없습니다." },
      { status: 404 },
    );
  }
  adminOrders.splice(index, 1);
  return new NextResponse(null, { status: 204 });
}
```


URL の文字列を数値化し、安全な正の整数か確かめる。abc は 400、形式が正しくても存在しない 999 は 404 だった。1e0 も 1 に変換されるため、十進数字だけを許す場合は変換前に文字列も検証する。

先頭の添字は 0 なので !index は先頭を拒否し、-1 を通してしまう。splice(-1, 1) は末尾を削除するため、-1 で必ず処理を終える。const 配列でも要素は変更できる。

## 04 · 実装した Hook の削除処理


```typescript
const deleteOrder = useCallback(async (id: number): Promise<boolean> => {
  if (mutationLockRef.current) return false;
  mutationLockRef.current = true;
  setDeleteError(null);
  setDeletingOrderId(id);
  try {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`주문 삭제 실패: ${response.status}`);
    }
    mutationVersionRef.current += 1;
    setOrders(prev => prev.filter(order => order.id !== id));
    return true;
  } catch (err: unknown) {
    setDeleteError(getErrorMessage(err));
    return false;
  } finally {
    mutationLockRef.current = false;
    setDeletingOrderId(null);
  }
}, []);
```


useRef は次の描画を待たずにロックを切り替える。useState は対象 ID とエラーを画面に伝える。共有ロックは別の注文の PATCH も一時停止する。成功時は filter で新しい配列を作り、catch では一覧を変更しない。

古い GET への対策はコードで確認した。新しい GET が始まれば以前の requestId の結果を破棄する。取得中に更新が成功して mutationVersion が変われば最新の GET が再取得する。競合の再現試験は未実施。

## 05 · 画面とキャンセル


```typescript
const isDisabled = isUpdating || isDeleting || isMutating;
const handleDelete = async () => {
  if (isDisabled) return;
  const confirmed = window.confirm(
    `주문 #${order.id}을 삭제하시겠습니까?\n삭제한 주문은 복구할 수 없습니다.`,
  );
  if (!confirmed) return;
  await onDelete(order.id);
};
```


キャンセル後に 3 番が残ってよいか。正しい。onDelete に到達しないため通信記録も空になる。ページは処理中の ID のどちらかが null 以外なら isMutating を true にし、対象のカードだけに削除中と表示する。

## 06 · コンソール実験を一つの関数で再現


```javascript
async function test(parse) {
  try {
    const response = new Response(null, { status: 204 });
    console.log("A", response.status, response.ok);
    if (!response.ok) throw new Error("주문 삭제 실패");
    console.log("B");
    if (parse) await response.json();
    console.log("C");
  } catch (error) {
    console.log("D", error);
  } finally {
    console.log("E");
  }
  console.log("F");
}
// await test(true)
// await test(false)
```


- true → A → B → D → E → F · Unexpected end of input
- false → A → B → C → E → F

両方とも 204、ok=true。最初の実験では空の本文を解析して C を飛ばした。catch で再送出せず戻り値もないため、どちらも fulfilled(undefined) になった。実際の削除関数は失敗時に false を返す。

## 07 · 実務での注意点

メモリ上の配列はサーバー再起動で初期化される。最大値に 1 を足す採番で 3 番が再利用された。遅れて届いた再試行が別の注文に作用し得るため、本番では再利用しない ID と取消履歴を検討する。応答が途切れた場合は再試行前に再取得する。
