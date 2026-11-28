"use client";

import { useState, useRef } from "react";
import type { FormEvent } from "react";
import type { CreateOrderInput } from "@/src/types/order";

const PRODUCT = {
  productId: 1,
  name: "무선 키보드",
  price: 59000,
};

interface OrderCreateFormProps {
  onSuccess?: () => void | Promise<void>;
}

export default function OrderCreateForm({ onSuccess }: OrderCreateFormProps) {
  // 1. 입력값 상태
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState("1");

  // 2. 요청 상태
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submittingRef = useRef(false);

  // 3. 화면 표시용 주문 금액
  const parsedQuantity = Number(quantity);

  const totalPrice =
    Number.isInteger(parsedQuantity) && parsedQuantity > 0
      ? PRODUCT.price * parsedQuantity
      : 0;

  // 4. 주문 등록 이벤트
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 중복 요청 방지
    if (submittingRef.current) return;

    setError("");
    setSuccess("");

    // 5. 입력값 검증
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("모든 주문자 정보를 입력해 주세요.");
      return;
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setError("수량은 1 이상의 정수여야 합니다.");
      return;
    }

    // 6. 요청 데이터 생성
    const orderInput: CreateOrderInput = {
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items: [
        {
          ...PRODUCT,
          quantity: parsedQuantity,
        },
      ],
    };

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // 7. POST API 요청
      const response = await fetch("/api/admin/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderInput),
      });

      const data = await response.json();

      // 8. 응답 검증
      if (!response.ok || data.success !== true) {
        throw new Error(data.message || "주문 등록에 실패했습니다.");
      }

      // 9. 성공 처리
      setSuccess("주문이 정상적으로 등록되었습니다.");

      // 입력값 초기화
      setName("");
      setPhone("");
      setAddress("");
      setQuantity("1");

      // 주문 목록 갱신
      try {
        await onSuccess?.();
      } catch {
        setSuccess("주문은 등록되었지만 목록 갱신에 실패했습니다.");
      }
    } catch (err) {
      // 10. 오류 처리
      setError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.",
      );
    } finally {
      // 11. 요청 상태 초기화
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // 12. 화면 렌더링
  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-6">
      <h2 className="text-xl font-bold">신규 주문 등록</h2>

      <fieldset disabled={isSubmitting} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">
            주문자 이름
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력하세요"
              required
              className="mt-1 w-full rounded border p-2"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium">
            연락처
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="010-0000-0000"
              required
              className="mt-1 w-full rounded border p-2"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium">
            배송 주소
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="배송 주소를 입력하세요"
              required
              className="mt-1 w-full rounded border p-2"
            />
          </label>
        </div>

        <div className="rounded border p-4">
          <p className="font-medium">{PRODUCT.name}</p>

          <p>{PRODUCT.price.toLocaleString()}원</p>

          <label className="mt-3 block text-sm">
            주문 수량
            <input
              type="number"
              min={1}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="mt-1 w-full rounded border p-2"
            />
          </label>
        </div>

        <div className="flex justify-between">
          <span>예상 주문 금액</span>

          <strong>{totalPrice.toLocaleString()}원</strong>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-blue-600 p-3
                     text-white disabled:bg-gray-400"
        >
          {isSubmitting ? "등록 중..." : "주문 등록"}
        </button>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-sm text-green-600">
          {success}
        </p>
      )}
    </form>
  );
}
