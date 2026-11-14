import { NextRequest, NextResponse } from "next/server";
import { orders } from "@/lib/orderStore";
import { SimpleOrderStatus } from "@/lib/orders";

const validStatuses: SimpleOrderStatus[] = ["PENDING", "SHIPPED", "DELIVERED"];

export async function PATCH(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  // 1. URL에서 주문 ID 추출
  const { id } = await context.params;
  const orderId = Number(id);

  // 2. 주문 ID 검증
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { error: "올바른 주문 ID를 입력하세요." },
      { status: 400 },
    );
  }

  // 3. 주문 검색
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return NextResponse.json(
      { error: "주문을 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  // 4. 요청 Body 읽기
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "올바른 JSON을 입력하세요." },
      { status: 400 },
    );
  }

  // 5. 주문 상태 검증
  if (
    typeof body !== "object" ||
    body === null ||
    !("status" in body) ||
    typeof body.status !== "string" ||
    !validStatuses.some((status) => status === body.status)
  ) {
    return NextResponse.json(
      { error: "올바른 주문 상태를 입력하세요." },
      { status: 400 },
    );
  }

  // 6. 주문 상태 변경
  order.status = body.status as SimpleOrderStatus;

  // 7. 수정된 주문 반환
  return NextResponse.json(order, {
    status: 200,
  });
}
