# Kafka Backend: Khoi tao, Kien truc, Flow

Tai lieu nay mo ta cach dua Kafka vao he thong PBC backend (`order`, `inventory`, `payment`, `auth`) theo huong it thay doi code nhat.

## 1) Khoi tao

### 1.1 Yeu cau

- Kafka cluster (local: Docker Compose)
- Node.js services dung chung `@pbc/types`
- Thu vien Kafka cho Node (`kafkajs`)

### 1.2 Bien moi truong de xuat

```env
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=module-federation
KAFKA_MODE=kafka
KAFKA_TOPIC_EVENTS=pbc-events
KAFKA_GROUP_ORDER=order-pbc-group
KAFKA_GROUP_INVENTORY=inventory-pbc-group
KAFKA_GROUP_PAYMENT=payment-pbc-group
```

### 1.3 Buoc khoi tao trong moi PBC API

1. Tao `Kafka producer` cho viec publish event.
2. Tao `Kafka consumer` voi `groupId` rieng cho service.
3. Subscribe topic event chung (`pbc-events`) hoac topic theo domain.
4. Mapping `event.topic -> handler` (giong interface `eventBus.on(...)` hien tai).
5. Khoi dong consumer trong `start<Service>()` truoc khi nhan traffic.

## 2) Kien truc de xuat

- Moi PBC API vua la producer vua la consumer.
- `order-api` phat sinh event nghiep vu khi co thay doi trang thai don.
- `inventory-api`, `payment-api` consume va phat tiep event ket qua.
- Frontend khong noi truc tiep Kafka; frontend di qua API gateway/REST.
- Su dung `event envelope` thong nhat:
  - `eventId` (dedupe)
  - `topic`
  - `payload`
  - `source`
  - `timestamp`
  - `traceId` (tracing xuyen service)

## 3) Luu do kien truc

```mermaid
flowchart LR
    FE[Shell/UI Frontend]
    OGW[Order API]
    IGW[Inventory API]
    PGW[Payment API]
    AGW[Auth API]
    K[(Kafka Cluster)]
    ODB[(Order DB)]
    IDB[(Inventory DB)]
    PDB[(Payment DB)]

    FE -->|HTTP/REST| OGW
    FE -->|HTTP/REST| AGW

    OGW <--> ODB
    IGW <--> IDB
    PGW <--> PDB

    OGW -->|publish ORDER_*| K
    IGW -->|consume ORDER_*| K
    IGW -->|publish STOCK_*| K
    PGW -->|consume ORDER_CANCELLED_*| K
    PGW -->|publish PAYMENT_*/REFUND_*| K
    OGW -->|consume STOCK_*/PAYMENT_*| K
```

## 4) Flow nghiep vu chinh (Dat hang)

1. Client goi `POST /orders` vao `order-api`.
2. `order-api` luu don o trang thai `PENDING`.
3. `order-api` publish `ORDER_CREATED`.
4. `inventory-api` consume `ORDER_CREATED`:
   - Du hang -> reserve stock -> publish `STOCK_RESERVED`.
   - Thieu hang -> publish `STOCK_FAILED`.
5. `order-api` consume:
   - `STOCK_RESERVED` -> cap nhat `PROCESSING`.
   - `STOCK_FAILED` -> cap nhat `FAILED`/`CANCELLED`.
6. `payment-api` xu ly thanh toan va publish `PAYMENT_COMPLETED` hoac `PAYMENT_FAILED`.
7. `order-api` consume payment event de chot `COMPLETED` hoac rollback.

## 5) Luu do sequence (Order -> Inventory -> Payment)

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant OrderAPI as Order API
    participant Kafka
    participant InventoryAPI as Inventory API
    participant PaymentAPI as Payment API

    Client->>OrderAPI: POST /orders
    OrderAPI->>OrderAPI: Save order (PENDING)
    OrderAPI->>Kafka: Publish ORDER_CREATED

    Kafka-->>InventoryAPI: ORDER_CREATED
    InventoryAPI->>InventoryAPI: Reserve stock
    alt Du hang
        InventoryAPI->>Kafka: Publish STOCK_RESERVED
    else Thieu hang
        InventoryAPI->>Kafka: Publish STOCK_FAILED
    end

    Kafka-->>OrderAPI: STOCK_RESERVED / STOCK_FAILED
    alt STOCK_RESERVED
        OrderAPI->>OrderAPI: Update order PROCESSING
        OrderAPI->>Kafka: Publish ORDER_READY_FOR_PAYMENT
        Kafka-->>PaymentAPI: ORDER_READY_FOR_PAYMENT
        PaymentAPI->>PaymentAPI: Charge payment
        PaymentAPI->>Kafka: Publish PAYMENT_COMPLETED / PAYMENT_FAILED
        Kafka-->>OrderAPI: PAYMENT_COMPLETED / PAYMENT_FAILED
        OrderAPI->>OrderAPI: Final status COMPLETED or FAILED
    else STOCK_FAILED
        OrderAPI->>OrderAPI: Update order FAILED/CANCELLED
    end
```

## 6) Nguyen tac bat buoc khi len production

- Idempotency cho tat ca consumer handler.
- Retry co gioi han + Dead Letter Topic.
- Message key = `orderId` de giu thu tu theo don.
- Outbox pattern de tranh mat event khi loi giua DB va Kafka.
- Theo doi metric: consumer lag, retry count, failed events.

## 7) Mapping nhanh voi code hien tai

- `eventBus.emit(...)` hien tai -> `producer.send(...)`.
- `eventBus.on(...)` hien tai -> `consumer.run({ eachMessage })` + router theo `topic`.
- Cac handler hien co (`on-order-created`, `on-stock-failed`, `on-order-cancelled`) giu nguyen logic nghiep vu, chi doi adapter event bus.

