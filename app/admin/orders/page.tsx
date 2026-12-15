"use client";

import useOrders from "./hooks/useOrders";
import OrderCard from "./components/OrderCard";
import OrderCreateForm from "@/src/components/admin/OrderCreateForm";

export default function AdminOrdersPage() {
  const {
    // 주문 목록 조회
    orders,
    isLoading,
    error,

    // 주문 상태 변경
    updateError,
    updatingOrderId,
    updateOrderStatus,

    // Day 36: 주문 삭제
    deleteError,
    deleteOrder,
    deletingOrderId,

    // 주문 목록 재조회
    refetch,
  } = useOrders();

  // PATCH 또는 DELETE 진행 여부
  const isMutating = updatingOrderId !== null || deletingOrderId !== null;

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        {/* 페이지 제목 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">관리자 주문 목록</h1>

          <p className="mt-2 text-sm text-gray-500">
            전체 주문과 현재 배송 상태를 확인할 수 있습니다.
          </p>
        </div>

        {/* 주문 등록 폼 */}
        <div className="mb-8">
          <OrderCreateForm onSuccess={refetch} />
        </div>

        {/* 주문 목록 로딩 */}
        {isLoading && <p>주문을 불러오는 중입니다...</p>}

        {/* 주문 조회 오류 */}
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            조회 오류: {error}
          </p>
        )}

        {/* 주문 상태 변경 오류 */}
        {updateError && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            상태 변경 오류: {updateError}
          </p>
        )}

        {/* Day 36: 주문 삭제 오류 */}
        {deleteError && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            삭제 오류: {deleteError}
          </p>
        )}

        {/* 주문 목록이 비어 있는 경우 */}
        {!isLoading && !error && orders.length === 0 && <p>주문이 없습니다.</p>}

        {/* 주문 목록 */}
        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onStatusChange={updateOrderStatus}
                onDelete={deleteOrder}
                isUpdating={updatingOrderId === order.id}
                isDeleting={deletingOrderId === order.id}
                isMutating={isMutating}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
