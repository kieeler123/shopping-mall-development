# Day 34 — 開発日誌

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## 今日の作業

管理用の詳細注文型とメモリストアを整理し、GET/PATCH APIを接続。useOrdersの取得・更新処理とOrderCardのローディングUXを学習。パスエイリアスと型の不一致も確認。

## 実際に観察したエラー

一般PATCHの404/400、一般GETのSHIPPEDを報告。OrderCompletePageの暗黙any、OrderSearchのSimpleOrder→Order型エラーを確認。GET応答の誤った配列扱いも発見。

## 原因分析と解決過程

GETはdata.ordersを使う。管理PATCHは韓国語ステータスを受ける別ルートにする。SimpleOrderとOrderを分離し、更新エラーを別stateにする。OrderCompletePageのanyの根本原因は未確定。

## 検証結果

管理GETは画像でsuccess:true、count:2を確認。管理PATCHはユーザーがPostman成功を報告。管理UIの表示はユーザー申告。ローディング・重複防止のブラウザー証拠と採点記録はない。

## 振り返りと次の課題

次回: useOrdersStorageの型検証、注文単位のローディング、DB永続化、認証・権限、状態遷移ルール。
