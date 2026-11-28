# Day 35 — Development Log

> 2026-11-29 · Next.js Shopping Mall · POST API · CreateOrderInput · refetch · UTC/KST

## Work covered

Studied POST, JSON, input types, server validation, Postman procedures, the creation form, list refresh and UTC/KST.

## Observed errors and behavior

The user supplied useOrders and TS2339: Property refetch does not exist. They also asked why existing order dates did not change.

## Analysis and fixes

The loader was scoped to useEffect and refetch was absent from the returned object. A reusable loader and return contract were discussed. UTC output, Korean calendar dates and stored values were distinguished.

## Verification

The user explicitly confirmed understanding UTC/KST. The final project source, actual HTTP responses and full test outcomes were not independently verified for this archive.

## Reflection and next steps

Synchronize server data and UI state. Day 36 will update the list only after successful DELETE and preserve it on failure.

