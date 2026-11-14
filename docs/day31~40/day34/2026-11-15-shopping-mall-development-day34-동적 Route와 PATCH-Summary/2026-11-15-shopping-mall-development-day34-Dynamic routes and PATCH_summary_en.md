# Day 34 — Complete Review

> 2026-11-15 · Next.js Shopping Mall · Dynamic Route · 관리자 GET/PATCH · 타입 검증 · React UI 동기화

## Learning objectives

Read an order ID from a Next.js dynamic route, validate and update order status with PATCH, and synchronize the admin React UI. Distinguish SimpleOrder from the richer admin Order type.

## Core concepts learned today

Route handlers await context.params. GET /api/admin/orders returns {success,count,orders}. PATCH /api/admin/orders/[id] validates the ID, existence, JSON body, and allowed Korean status values, then returns the updated Order. useOrders reads data.orders and replaces the updated record with map.

## Code actually written or modified

Defined admin Order/OrderStatus in types/order.ts, used a two-order sample adminOrderStore, created admin GET/PATCH handlers, updated useOrders URLs and response parsing, and added OrderCard disabled/loading UX. tsconfig paths maps @/* to ./*. Found a SimpleOrder vs Order mismatch in OrderSearch.

## Key takeaways and tips

Match API response contracts to client parsing. Do not mask type mismatches with any. A useRef lock allows one in-flight PATCH globally. In-memory storage is not durable; production requires authorization.
