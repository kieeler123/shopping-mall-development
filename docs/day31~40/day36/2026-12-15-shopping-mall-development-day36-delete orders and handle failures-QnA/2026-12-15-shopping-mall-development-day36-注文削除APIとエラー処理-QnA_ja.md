# Day 36 · 注文削除APIとエラー処理 / 問題と解答

2026-12-15 · Next.js / React / TypeScript

## Q01 · POST が 400 でも成功ログが出る理由は？

<details>
<summary>解答と解説</summary>

Q1 B → B。400 でも fetch は応答を返す。ok を検査せず refetch が成功すれば次のログが出る。

</details>

## Q02 · 500 で注文が消える不具合の直し方は？

<details>
<summary>解答と解説</summary>

Q2 C → C。fetch 直後では 500 でも実行される。!response.ok で throw する分岐の後に filter を置く。

</details>

## Q03 · 204 の解析でロックまで残るのはなぜ？

<details>
<summary>解答と解説</summary>

Q3 D → C。空の本文は {} と異なる。解析失敗で try 後半の描画更新と解除を飛ばす。解析を省き finally で解除する。

</details>

## Q04 · B の直後に解析した場合の出力は？

<details>
<summary>解答と解説</summary>

Q3-R A → B。A B D E F。例外で C を飛ばし D に移る。E は後処理、F はその次の文。解析を省くと A B C E F。

</details>

## Q05 · 両方の Promise が fulfilled になる理由は？

<details>
<summary>解答と解説</summary>

内部の拒否を catch で処理し、再送出していない。明示的な戻り値がないため undefined になる。

</details>

## Q06 · 空の POST と {} はどこで失敗する？

<details>
<summary>解答と解説</summary>

空の本文は request.json() で実際に 400。{} は解析後の必須項目検証で 400 になる想定。

</details>

## Q07 · abc と 999 の応答が異なる理由は？

<details>
<summary>解答と解説</summary>

abc は NaN なので検索前に 400。999 は検証を通るが findIndex が -1 で 404。

</details>

## Q08 · if (!index) はなぜ危険？

<details>
<summary>解答と解説</summary>

0 は偽、-1 は真。先頭を拒否する一方で存在しない ID により末尾を消しかねない。index === -1 と比較する。

</details>

## Q09 · キャンセル後は何を確認する？

<details>
<summary>解答と解説</summary>

カードと通信の両方を見る。3 番が残り Fetch/XHR が空なら早期リターンを確認できる。

</details>

## Q10 · 204 の次が 404 でも冪等か？

<details>
<summary>解答と解説</summary>

再登録がなければどちらの後も対象は存在しない。ID を再利用すると次の対象が変わり得る。

</details>

## Q11 · Offline と 500 の違いは？

<details>
<summary>解答と解説</summary>

Offline では fetch が拒否され、500 では受信後に明示的に throw する。どちらも catch で記録し finally で解除する。

</details>

## Q12 · 3G の画面だけで二重送信防止を確認できる？

<details>
<summary>解答と解説</summary>

無効化と pending 1 件のみ確認した。新規テスト注文で履歴を消し、待機中に再クリックして完了までの DELETE 件数を数える。

</details>

## Q13 · GET が一件キャンセルされたら障害か？

<details>
<summary>解答と解説</summary>

後続の 200 と一覧を確認した。cleanup の abort と開発時の Effect 再実行で説明できる可能性はあるが未確定。

</details>

## Q14 · 古い GET で削除したカードが戻ったら？

<details>
<summary>解答と解説</summary>

requestId で最新の取得を選び、更新世代が変われば再取得する。キャッシュを無効にしても応答順は保証されない。

</details>
