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

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  // 1. URL에서 주문 ID 추출
  const { id } = await context.params;
  const orderId = Number(id);

  // 2. 주문 ID 유효성 검사
  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { success: false, error: "올바른 주문 ID를 입력하세요." },
      { status: 400 },
    );
  }

  // 3. 삭제할 주문의 배열 인덱스 검색
  const orderIndex = adminOrders.findIndex((item) => item.id === orderId);

  // 4. 삭제 대상 존재 여부 확인
  if (orderIndex === -1) {
    return NextResponse.json(
      { success: false, error: "주문을 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  // 5. 해당 주문 한 개 삭제
  adminOrders.splice(orderIndex, 1);

  // 6. 삭제 성공 응답
  return new NextResponse(null, {
    status: 204,
  });
}
