export const EventTopics = {
  ORDER_CREATED: 'ORDER:ORDER_CREATED',
  ORDER_FAILED: 'ORDER:ORDER_FAILED',
  ORDER_FULFILLED: 'ORDER:FULFILLED',
  ORDER_CANCELLED_BY_ADMIN: 'ORDER:CANCELLED_BY_ADMIN',
  STOCK_RESERVED: 'INVEN:STOCK_RESERVED',
  STOCK_FAILED: 'INVEN:STOCK_FAILED',
  STOCK_RELEASED: 'INVEN:STOCK_RELEASED',
  PAYMENT_COMPLETED: 'PAY:PAYMENT_COMPLETED',
  PAYMENT_FAILED: 'PAY:PAYMENT_FAILED',
  REFUND_COMPLETED: 'PAY:REFUND_COMPLETED',
} as const;

export type EventTopic = (typeof EventTopics)[keyof typeof EventTopics];

export interface OrderCreatedPayload {
  orderId: string;
  userId: string;
  items: Array<{ productId: string; productName: string; price: number; quantity: number }>;
  totalAmount: number;
}

export interface OrderFailedPayload {
  orderId: string;
  reason: string;
}

export interface OrderFulfilledPayload {
  orderId: string;
  userId: string;
  items: Array<{ productId: string; productName: string; price: number; quantity: number }>;
}

export interface OrderCancelledByAdminPayload {
  orderId: string;
  userId: string;
  items: Array<{ productId: string; productName: string; price: number; quantity: number }>;
  paymentIntentId?: string;
}

export interface StockReservedPayload {
  orderId: string;
  userId: string;
  items: Array<{ productId: string; quantity: number }>;
  totalAmount: number;
}

export interface StockFailedPayload {
  orderId: string;
  reason: string;
}

export interface StockReleasedPayload {
  orderId: string;
  items: Array<{ productId: string; quantity: number }>;
}

export interface PaymentCompletedPayload {
  orderId: string;
  userId: string;
  amount: number;
  transactionId: string;
  paymentIntentId?: string;
  cartItems?: Array<{ productId: string; productName: string; price: number; quantity: number }>;
}

export interface PaymentFailedPayload {
  orderId: string;
  userId: string;
  reason: string;
}

export interface RefundCompletedPayload {
  orderId: string;
  transactionId: string;
  amount: number;
}

export type EventPayloadMap = {
  [EventTopics.ORDER_CREATED]: OrderCreatedPayload;
  [EventTopics.ORDER_FAILED]: OrderFailedPayload;
  [EventTopics.ORDER_FULFILLED]: OrderFulfilledPayload;
  [EventTopics.ORDER_CANCELLED_BY_ADMIN]: OrderCancelledByAdminPayload;
  [EventTopics.STOCK_RESERVED]: StockReservedPayload;
  [EventTopics.STOCK_FAILED]: StockFailedPayload;
  [EventTopics.STOCK_RELEASED]: StockReleasedPayload;
  [EventTopics.PAYMENT_COMPLETED]: PaymentCompletedPayload;
  [EventTopics.PAYMENT_FAILED]: PaymentFailedPayload;
  [EventTopics.REFUND_COMPLETED]: RefundCompletedPayload;
};

export interface PBCEvent<T extends EventTopic = EventTopic> {
  topic: T;
  payload: T extends keyof EventPayloadMap ? EventPayloadMap[T] : unknown;
  timestamp: number;
  source: string;
}

export interface PBCSDKMessage {
  type: 'PBC_EVENT';
  event: PBCEvent;
}
