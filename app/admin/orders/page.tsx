"use client";

import useOrders from "./hooks/useOrders";
import OrderCard from "./components/OrderCard";
import OrderCreateForm from "@/src/components/admin/OrderCreateForm";

export default function AdminOrdersPage() {
  const {
    orders,
    isLoading,
    error,
    updateError,
    updatingOrderId,
    updateOrderStatus,
    refetch, // 추가
  } = useOrders();

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">관리자 주문 목록</h1>

          <p className="mt-2 text-sm text-gray-500">
            전체 주문과 현재 배송 상태를 확인할 수 있습니다.
          </p>
        </div>

        {/* 신규 추가 시작 */}
        <div className="mb-8">
          <OrderCreateForm onSuccess={refetch} />
        </div>
        {/* 신규 추가 끝 */}

        {isLoading && <p>주문을 불러오는 중입니다...</p>}

        {error && <p>오류: {error}</p>}

        {updateError && (
          <p role="alert" className="text-red-600">
            상태 변경 오류: {updateError}
          </p>
        )}

        {!isLoading && !error && orders.length === 0 && <p>주문이 없습니다.</p>}

        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onStatusChange={updateOrderStatus}
                isUpdating={updatingOrderId === order.id}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
