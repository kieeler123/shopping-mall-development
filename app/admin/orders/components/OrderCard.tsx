"use client";

import OrderItemList from "./OrderItemList";
import type { OrderCardProps } from "@/src/types/order";

type Props = OrderCardProps & {
  // 주문 상태 변경 중
  isUpdating?: boolean;

  // 현재 주문 삭제 중
  isDeleting?: boolean;

  // 전체 주문 중 PATCH 또는 DELETE 진행 중
  isMutating?: boolean;

  // 주문 삭제 함수
  onDelete: (id: number) => Promise<boolean>;
};

export default function OrderCard({
  order,
  onStatusChange,
  onDelete,
  isUpdating = false,
  isDeleting = false,
  isMutating = false,
}: Props) {
  // 상태 변경 및 삭제 버튼 비활성화 조건
  const isDisabled = isUpdating || isDeleting || isMutating;

  // ==================================================
  // Day 36: 주문 삭제 확인
  // ==================================================

  const handleDelete = async () => {
    // 1. 중복 요청 방지
    if (isDisabled) {
      return;
    }

    // 2. 사용자 삭제 확인
    const confirmed = window.confirm(
      `주문 #${order.id}을 삭제하시겠습니까?\n삭제한 주문은 복구할 수 없습니다.`,
    );

    // 3. 취소 시 삭제 요청 중단
    if (!confirmed) {
      return;
    }

    // 4. 부모 컴포넌트의 삭제 함수 실행
    await onDelete(order.id);
  };

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      {/* 주문 기본 정보 */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">주문 #{order.id}</h2>

          <p className="text-sm text-gray-500">{order.createdAt}</p>
        </div>

        {/* 주문 상태 변경 */}
        <div>
          <select
            value={order.status}
            disabled={isDisabled}
            onChange={(event) => {
              if (isDisabled) return;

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

          {/* 상태 변경 진행 메시지 */}
          {isUpdating && (
            <p role="status" className="mt-2 text-sm text-blue-600">
              상태 변경 중...
            </p>
          )}
        </div>
      </div>

      {/* 주문자 정보 */}
      <div className="mb-4 space-y-1">
        <p>주문자: {order.name}</p>
        <p>전화번호: {order.phone}</p>
        <p>배송지: {order.address}</p>
      </div>

      {/* 주문 상품 목록 */}
      <OrderItemList items={order.items} />

      {/* Day 36: 삭제 버튼 및 총 주문금액 */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={isDisabled}
          aria-label={`주문 ${order.id} 삭제`}
          aria-busy={isDeleting}
          className="
            rounded-lg
            border
            border-red-200
            bg-red-50
            px-4
            py-2
            text-sm
            font-medium
            text-red-600
            transition-colors
            enabled:hover:border-red-600
            enabled:hover:bg-red-600
            enabled:hover:text-white
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {isDeleting ? "삭제 중..." : "주문 삭제"}
        </button>

        <p className="text-right font-bold">
          총 주문금액: {order.totalPrice.toLocaleString()}원
        </p>
      </div>
    </section>
  );
}
