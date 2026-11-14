"use client";

import OrderItemList from "./OrderItemList";
import type { OrderCardProps } from "@/src/types/order";

type Props = OrderCardProps & {
  isUpdating?: boolean;
};

export default function OrderCard({
  order,
  onStatusChange,
  isUpdating = false,
}: Props) {
  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">주문 #{order.id}</h2>
          <p className="text-sm text-gray-500">{order.createdAt}</p>
        </div>

        <div>
          <select
            value={order.status}
            disabled={isUpdating}
            onChange={(event) => {
              if (isUpdating) return;

              void onStatusChange(
                order.id,
                event.target.value as typeof order.status,
              );
            }}
            className="rounded border p-2 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`주문 ${order.id} 상태`}
          >
            <option value="주문완료">주문완료</option>
            <option value="결제완료">결제완료</option>
            <option value="상품준비중">상품준비중</option>
            <option value="배송중">배송중</option>
            <option value="배송완료">배송완료</option>
            <option value="취소완료">취소완료</option>
          </select>

          {isUpdating && (
            <p role="status" className="mt-2 text-sm text-blue-600">
              상태 변경 중...
            </p>
          )}
        </div>
      </div>

      <div className="mb-4 space-y-1">
        <p>주문자: {order.name}</p>
        <p>전화번호: {order.phone}</p>
        <p>배송지: {order.address}</p>
      </div>

      <OrderItemList items={order.items} />

      <p className="mt-4 text-right font-bold">
        총 주문금액: {order.totalPrice.toLocaleString()}원
      </p>
    </section>
  );
}
