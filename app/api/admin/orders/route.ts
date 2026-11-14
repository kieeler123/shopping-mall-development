import { NextResponse } from "next/server";
import { adminOrders } from "@/lib/adminOrderStore";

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
