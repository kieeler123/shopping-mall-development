import { NextResponse } from "next/server";
import { adminOrders } from "@/lib/adminOrderStore";
import { CreateOrderInput, Order } from "@/src/types/order";

export async function GET() {
  try {
    return NextResponse.json(
      {
        success: true,
        count: adminOrders.length,
        orders: adminOrders,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("관리자 주문 조회 오류:", error);

    return NextResponse.json(
      {
        success: false,
        error: "관리자 주문 목록을 불러올 수 없습니다.",
      },
      { status: 500 },
    );
  }
}

// 기존 adminOrders 및 GET 함수 유지

// 주문 입력 데이터 검증
function isCreateOrderInput(body: unknown): body is CreateOrderInput {
  if (typeof body !== "object" || body === null) {
    return false;
  }

  const input = body as Record<string, unknown>;

  return (
    typeof input.name === "string" &&
    input.name.trim().length > 0 &&
    typeof input.phone === "string" &&
    input.phone.trim().length > 0 &&
    typeof input.address === "string" &&
    input.address.trim().length > 0 &&
    Array.isArray(input.items) &&
    input.items.length > 0 &&
    input.items.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.productId === "number" &&
        Number.isInteger(item.productId) &&
        item.productId > 0 &&
        typeof item.name === "string" &&
        item.name.trim().length > 0 &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        typeof item.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    )
  );
}

// 주문 등록 API
export async function POST(request: Request) {
  let body: unknown;

  // 1. JSON Body 파싱
  try {
    body = await request.json();
  } catch {
    return Response.json(
      {
        success: false,
        message: "잘못된 JSON 형식입니다.",
      },
      { status: 400 },
    );
  }

  // 2. 입력값 검증
  if (!isCreateOrderInput(body)) {
    return Response.json(
      {
        success: false,
        message: "주문 정보가 올바르지 않습니다.",
      },
      { status: 400 },
    );
  }

  // 3. 주문 총금액 계산
  const totalPrice = body.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (!Number.isFinite(totalPrice)) {
    return Response.json(
      {
        success: false,
        message: "주문 금액이 올바르지 않습니다.",
      },
      { status: 400 },
    );
  }

  // 4. 새로운 주문 ID 생성
  const newId = Math.max(0, ...adminOrders.map((order) => order.id)) + 1;

  // 5. 주문 객체 생성
  const newOrder: Order = {
    id: newId,
    name: body.name.trim(),
    phone: body.phone.trim(),
    address: body.address.trim(),
    items: body.items.map((item) => ({
      productId: item.productId,
      name: item.name.trim(),
      price: item.price,
      quantity: item.quantity,
    })),
    totalPrice,
    createdAt: new Date().toLocaleDateString("sv-SE", {
      timeZone: "Asia/Seoul",
    }),
    status: "주문완료",
  };

  // 6. 주문 배열에 저장
  adminOrders.push(newOrder);

  // 7. 성공 응답 반환
  return Response.json(
    {
      success: true,
      order: newOrder,
    },
    { status: 201 },
  );
}
