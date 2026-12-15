"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Order, OrderStatus } from "@/src/types/order";

export default function useOrders() {
  // 주문 목록
  const [orders, setOrders] = useState<Order[]>([]);

  // 주문 조회 상태
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 주문 상태 변경
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  // Day 36: 주문 삭제 상태
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);

  // Day 36: PATCH와 DELETE 공통 잠금
  const mutationLockRef = useRef(false);

  // Day 36: GET 요청 순서 관리
  const requestIdRef = useRef(0);

  // Day 36: 데이터 변경 횟수 관리
  const mutationVersionRef = useRef(0);

  // ==================================================
  // GET: 주문 목록 조회
  // ==================================================

  const loadOrders = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      // 현재 GET 요청에 고유 번호 부여
      const requestId = ++requestIdRef.current;

      setIsLoading(true);
      setError(null);

      try {
        while (!signal?.aborted) {
          // 조회 시작 시점의 데이터 변경 횟수 저장
          const version = mutationVersionRef.current;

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

          // 더 최근의 GET 요청이 있다면 이전 응답 무시
          if (signal?.aborted || requestId !== requestIdRef.current) {
            return;
          }

          // 조회 도중 PATCH 또는 DELETE가 성공했다면 다시 조회
          if (version !== mutationVersionRef.current) {
            continue;
          }

          setOrders(data.orders as Order[]);
          return;
        }
      } catch (err: unknown) {
        if (!signal?.aborted && requestId === requestIdRef.current) {
          setError(getErrorMessage(err));
          throw err;
        }
      } finally {
        if (!signal?.aborted && requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  // 최초 주문 목록 조회
  useEffect(() => {
    const controller = new AbortController();

    void loadOrders(controller.signal).catch(() => {
      // 오류는 loadOrders 내부에서 처리
    });

    return () => {
      controller.abort();
    };
  }, [loadOrders]);

  // ==================================================
  // PATCH: 주문 상태 변경
  // ==================================================

  const updateOrderStatus = useCallback(
    async (id: number, status: OrderStatus): Promise<Order | null> => {
      // PATCH 또는 DELETE가 진행 중이면 차단
      if (mutationLockRef.current) {
        return null;
      }

      mutationLockRef.current = true;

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

        // 조회 중 데이터가 변경되었음을 기록
        mutationVersionRef.current += 1;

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
        mutationLockRef.current = false;
        setUpdatingOrderId(null);
      }
    },
    [],
  );

  // ==================================================
  // DELETE: 주문 삭제 (Day 36)
  // ==================================================

  const deleteOrder = useCallback(async (id: number): Promise<boolean> => {
    // 1. 중복 요청 및 PATCH와의 동시 실행 차단
    if (mutationLockRef.current) {
      return false;
    }

    // 2. 요청 잠금
    mutationLockRef.current = true;

    // 3. 삭제 상태 초기화
    setDeleteError(null);
    setDeletingOrderId(id);

    try {
      // 4. DELETE 요청
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "DELETE",
      });

      // 5. HTTP 응답 검증
      if (!response.ok) {
        throw new Error(`주문 삭제 실패: ${response.status}`);
      }

      // 6. 조회 중 데이터가 변경되었음을 기록
      mutationVersionRef.current += 1;

      // 7. 삭제 성공 후 주문 목록 갱신
      // 204 응답이므로 response.json() 호출하지 않음
      setOrders((prevOrders) => prevOrders.filter((order) => order.id !== id));

      // 8. 삭제 성공
      return true;
    } catch (err: unknown) {
      // 9. 삭제 실패 시 기존 목록 유지
      setDeleteError(getErrorMessage(err));

      return false;
    } finally {
      // 10. 성공 여부와 관계없이 잠금 해제
      mutationLockRef.current = false;
      setDeletingOrderId(null);
    }
  }, []);

  // ==================================================
  // 외부 컴포넌트에 상태 및 함수 제공
  // ==================================================

  return {
    orders,
    isLoading,
    error,

    updateError,
    updatingOrderId,
    updateOrderStatus,

    // Day 36 추가
    deleteError,
    deletingOrderId,
    deleteOrder,

    refetch: loadOrders,
  };
}

// 공통 에러 메시지 처리
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "알 수 없는 오류가 발생했습니다.";
}
