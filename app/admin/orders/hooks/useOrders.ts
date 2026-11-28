"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Order, OrderStatus } from "@/src/types/order";

export default function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const updatingRef = useRef(false);

  const loadOrders = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/admin/orders", {
          signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`주문 목록 조회 실패: ${response.status}`);
        }

        const data: unknown = await response.json();

        if (
          typeof data !== "object" ||
          data === null ||
          !("orders" in data) ||
          !Array.isArray(data.orders)
        ) {
          throw new Error("잘못된 주문 응답 형식입니다.");
        }

        if (!signal?.aborted) {
          setOrders(data.orders as Order[]);
        }
      } catch (err: unknown) {
        if (!signal?.aborted) {
          setError(getErrorMessage(err));
          throw err;
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    void loadOrders(controller.signal).catch(() => {
      // 오류는 loadOrders 내부에서 처리
    });

    return () => {
      controller.abort();
    };
  }, [loadOrders]);

  const updateOrderStatus = useCallback(
    async (id: number, status: OrderStatus): Promise<Order | null> => {
      if (updatingRef.current) {
        return null;
      }

      updatingRef.current = true;

      setUpdateError(null);
      setUpdatingOrderId(id);

      try {
        const response = await fetch(`/api/admin/orders/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        });

        if (!response.ok) {
          throw new Error(`주문 상태 변경 실패: ${response.status}`);
        }

        const updatedOrder: Order = await response.json();

        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order.id === updatedOrder.id ? updatedOrder : order,
          ),
        );

        return updatedOrder;
      } catch (err: unknown) {
        setUpdateError(getErrorMessage(err));
        return null;
      } finally {
        updatingRef.current = false;
        setUpdatingOrderId(null);
      }
    },
    [],
  );

  return {
    orders,
    isLoading,
    error,
    updateError,
    updatingOrderId,
    updateOrderStatus,
    refetch: loadOrders, // 추가
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "알 수 없는 오류가 발생했습니다.";
}
