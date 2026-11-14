import { NextRequest, NextResponse } from "next/server";

import { adminOrders } from "@/lib/adminOrderStore";
import type { OrderStatus } from "@/src/types/order";

const validStatuses: OrderStatus[] = [
  "주문완료",
  "결제완료",
  "상품준비중",
  "배송중",
  "배송완료",
  "취소완료",
];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const orderId = Number(id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { success: false, error: "올바른 주문 ID를 입력하세요." },
      { status: 400 },
    );
  }

  const order = adminOrders.find((item) => item.id === orderId);

  if (!order) {
    return NextResponse.json(
      { success: false, error: "주문을 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "올바른 JSON을 입력하세요." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("status" in body) ||
    typeof body.status !== "string" ||
    !validStatuses.some((status) => status === body.status)
  ) {
    return NextResponse.json(
      { success: false, error: "올바른 주문 상태를 입력하세요." },
      { status: 400 },
    );
  }

  order.status = body.status as OrderStatus;

  return NextResponse.json(order, { status: 200 });
}
