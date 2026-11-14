# Day 35 학습 계획 — POST API와 주문 등록

**Next.js Shopping Mall · 2026-11-15 · 90–120 min**

## 학습 목표
사용자가 주문 등록 폼을 작성하면 JSON Body를 POST API로 보내고, 서버가 검증한 뒤 주문을 생성하도록 구현한다.

## 핵심 질문
> 요청 본문은 어떻게 서버에 도착하며, 서버는 어떻게 새 주문을 생성할까?

## GET / PATCH / POST

| Method | Purpose | Example |
|---|---|---|
| GET | Read | Fetch orders |
| PATCH | Update | Change shipping status |
| POST | Create | Register a new order |

**팁:** 프론트엔드에서 검증해도 서버 검증은 반드시 필요하다. SimpleOrder와 관리자 Order 타입을 혼합하지 않는다.

## 단계별 일정

### Step 1. POST와 JSON Body 이해 (10 min)
GET/PATCH/POST 차이, Content-Type, JSON.stringify(), request.json()
- File / tool: `Concepts`

### Step 2. CreateOrderInput 타입 설계 (15 min)
Order와 생성 입력 타입 분리, 서버 생성 필드 식별
- File / tool: `types/order.ts`

### Step 3. POST API 구현 (20 min)
본문 검증, 금액 계산, ID 생성, 저장, 201 응답
- File / tool: `app/api/admin/orders/route.ts`

### Step 4. Postman 테스트 (15 min)
정상·누락·잘못된 JSON 요청 점검
- File / tool: `Postman / API`

### Step 5. 주문 등록 폼 구현 (25 min)
useState, fetch, 로딩·오류·중복 제출 처리
- File / tool: `OrderCreateForm.tsx`

### Step 6. 목록 연동과 최종 검증 (15 min)
POST 후 GET 목록에 새 주문 표시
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

## 검증 기준

- [ ] 정상 주문 → 201 Created
- [ ] 이름 또는 주소 누락 → 400 Bad Request
- [ ] 수량 0 이하 → 400 Bad Request
- [ ] 잘못된 JSON → 400 Bad Request
- [ ] 등록 후 GET → 새 주문 포함
- [ ] 중복 제출 방지

## 실습 주의사항
현재 adminOrders는 메모리 배열이므로 서버 재시작 후 주문 유지가 보장되지 않는다. API와 폼 연결을 먼저 학습하고 영구 저장은 별도로 다룬다.
