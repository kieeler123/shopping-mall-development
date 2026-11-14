import type { Order } from "@/src/types/order";

export const adminOrders: Order[] = [
  {
    id: 1,
    name: "김철수",
    phone: "010-1234-5678",
    address: "서울시 강남구",
    items: [
      {
        productId: 1,
        name: "무선 키보드",
        price: 59000,
        quantity: 1,
      },
    ],
    totalPrice: 59000,
    createdAt: "2026-11-15",
    status: "결제완료",
  },
  {
    id: 2,
    name: "이영희",
    phone: "010-2345-6789",
    address: "서울시 마포구",
    items: [
      {
        productId: 2,
        name: "게이밍 마우스",
        price: 35000,
        quantity: 1,
      },
    ],
    totalPrice: 35000,
    createdAt: "2026-11-15",
    status: "상품준비중",
  },
];
