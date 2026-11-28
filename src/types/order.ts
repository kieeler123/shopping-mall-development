export type OrderStatus =
  | "주문완료"
  | "결제완료"
  | "상품준비중"
  | "배송중"
  | "배송완료"
  | "취소완료";

export type OrderItem = {
  productId: number;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: number;
  name: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalPrice: number;
  createdAt: string;
  status: OrderStatus;
};

export type OrderCardProps = {
  order: Order;
  onStatusChange: (
    orderId: number,
    newStatus: OrderStatus,
  ) => void | Promise<Order | null>;
};

export type OrderItemListProps = {
  items: OrderItem[];
};

export type CreateOrderInput = Pick<
  Order,
  "name" | "phone" | "address" | "items"
>;
