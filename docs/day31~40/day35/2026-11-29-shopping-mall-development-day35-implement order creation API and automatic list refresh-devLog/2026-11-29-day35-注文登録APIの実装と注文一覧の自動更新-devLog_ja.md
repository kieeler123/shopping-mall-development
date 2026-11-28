# Day 35 — 開発日誌

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

## 今日の学習

POST、JSON、入力型、サーバー検証、Postmanの手順、登録フォーム、一覧再取得、UTC/KSTを学習した。

## 観察されたエラーと現象

ユーザーがuseOrdersのコードとTS2339: Property refetch does not existを提示した。既存注文の日付が変わらないことも質問した。

## 原因分析と対応

取得関数はuseEffect内にあり、refetchが戻り値に存在しなかった。再利用可能な取得関数と戻り値の設計を検討した。UTC出力、韓国の日付、保存済み値を区別した。

## 検証結果

ユーザーはUTC/KSTの理解完了を明示した。最終ソース、実際のHTTP応答、全テスト結果は本資料では独立検証していない。

## 振り返りと次の課題

サーバーデータとUIの同期が重要。Day 36ではDELETE成功時のみ一覧を更新し、失敗時は維持する。

