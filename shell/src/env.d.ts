/// <reference types="@rsbuild/core/types" />

declare module 'order_ui/OrderPanel' { const C: React.ComponentType; export default C; }
declare module 'order_ui/UserOrderHistory' { const C: React.ComponentType; export default C; }
declare module 'order_ui/AdminOrderManager' { const C: React.ComponentType; export default C; }
declare module 'inventory_ui/InventoryPanel' { const C: React.ComponentType; export default C; }
declare module 'inventory_ui/ProductGrid' {
  const C: React.ComponentType<{ onAddToCart?: (item: { productId: string; productName: string; price: number; image: string }) => void }>;
  export default C;
}
declare module 'payment_ui/PaymentPanel' { const C: React.ComponentType; export default C; }
declare module 'payment_ui/StripeCheckout' {
  const C: React.ComponentType<{ cartItems: any[]; userId: string; onSuccess: () => void; onCancel: () => void }>;
  export default C;
}
declare module 'auth_ui/LoginForm' {
  const C: React.ComponentType<{ onSuccess: (data: { token: string; user: { id: string; email: string; name: string; role: string } }) => void }>;
  export default C;
}
declare module 'auth_ui/RegisterForm' {
  const C: React.ComponentType<{ onSuccess: (data: { token: string; user: { id: string; email: string; name: string; role: string } }) => void }>;
  export default C;
}
declare module 'auth_ui/UserListPanel' { const C: React.ComponentType; export default C; }

declare module '@pbc/sdk' {
  export function initPBCSDK(): void;
  export function getPBCSDK(): {
    callAPI: (pbc: string, method: string, path: string, body?: unknown) => Promise<unknown>;
    subscribe: (eventType: string, callback: (payload: unknown) => void) => () => void;
    emit: (eventType: string, payload: unknown) => void;
    setToken: (token: string | null) => void;
    getToken: () => string | null;
  };
}
