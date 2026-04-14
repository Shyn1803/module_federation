---
name: E-commerce PBC Saga Architecture
overview: Transform the existing Module Federation 2.0 project (Rsbuild + React 19) into a full E-commerce Micro-frontend system with 3 PBCs (Order, Inventory, Payment) following vnpt-composable-v3 standards, implementing Saga Choreography for the Checkout flow with compensating transactions.
todos:
  - id: step-1
    content: "Step 1: Create monorepo structure (pnpm-workspace.yaml), scaffold all PBC directories (order/inventory/payment with api/ui/db), write pbc-contract.json for all 3 PBCs, create package.json and MF configs for each sub-package"
    status: completed
  - id: step-2
    content: "Step 2: Write Drizzle ORM schemas (schema.ts) in db/ for all 3 PBCs - orders table, inventory table, wallets+transactions tables - with proper status fields for Saga tracking"
    status: completed
  - id: step-3
    content: "Step 3: Build backend API layer - shared EventBus (Kafka sim), Express servers for each PBC with routes and Saga choreography handlers (consumers/producers), dev-server orchestrator"
    status: completed
  - id: step-4
    content: "Step 4: Build UI micro-frontends - PBC SDK (window.__PBC_SDK__), Shell host app, Order/Inventory/Payment panels as MF remotes with real-time event subscriptions"
    status: completed
isProject: false
---

# E-commerce PBC Saga Choreography Architecture

## Current State Analysis

The existing project at `D:\vnpt-projects\module_federation` is a **single MF 2.0 remote** built with:
- **Rsbuild 2.0 beta** + `@module-federation/rsbuild-plugin` 2.x
- **React 19** + TypeScript 5.7
- **pnpm** as package manager
- Exposes `ProviderComponent` on port **3001**

There is **no PBC structure**, no backend, no database, and no event system yet.

---

## Target Architecture

```mermaid
flowchart TB
  subgraph shellApp ["Shell App (Host - port 3000)"]
    ShellUI["Shell UI\nLoad & compose MF remotes"]
  end

  subgraph orderPBC ["PBC: Order"]
    OrderUI["ui/ (port 3001)\nMF Remote"]
    OrderAPI["api/ (port 4001)\nExpress Server"]
    OrderDB["db/\nDrizzle - orders table"]
  end

  subgraph inventoryPBC ["PBC: Inventory"]
    InvenUI["ui/ (port 3002)\nMF Remote"]
    InvenAPI["api/ (port 4002)\nExpress Server"]
    InvenDB["db/\nDrizzle - inventory table"]
  end

  subgraph paymentPBC ["PBC: Payment"]
    PayUI["ui/ (port 3003)\nMF Remote"]
    PayAPI["api/ (port 4003)\nExpress Server"]
    PayDB["db/\nDrizzle - wallets, transactions"]
  end

  subgraph infra ["Shared Infrastructure"]
    EventBus["Event Bus\nEventEmitter Kafka Sim"]
    PBCSDK["PBC SDK\nwindow.__PBC_SDK__"]
  end

  ShellUI -->|"MF remotes"| OrderUI
  ShellUI -->|"MF remotes"| InvenUI
  ShellUI -->|"MF remotes"| PayUI

  OrderUI -->|"__PBC_SDK__"| OrderAPI
  InvenUI -->|"__PBC_SDK__"| InvenAPI
  PayUI -->|"__PBC_SDK__"| PayAPI

  OrderAPI <-->|"Events"| EventBus
  InvenAPI <-->|"Events"| EventBus
  PayAPI <-->|"Events"| EventBus
```

---

## Saga Choreography Flow (Checkout)

```mermaid
sequenceDiagram
  participant User
  participant OrderAPI as Order API
  participant InvenAPI as Inventory API
  participant PayAPI as Payment API

  User->>OrderAPI: POST /orders (create)
  OrderAPI->>OrderAPI: Insert order (PENDING)
  OrderAPI-->>InvenAPI: ORDER:ORDER_CREATED

  alt Stock Available
    InvenAPI->>InvenAPI: Reserve stock (decrement)
    InvenAPI-->>PayAPI: INVEN:STOCK_RESERVED
    
    alt Balance Sufficient
      PayAPI->>PayAPI: Deduct balance
      PayAPI-->>OrderAPI: PAY:PAYMENT_COMPLETED
      OrderAPI->>OrderAPI: Update order (COMPLETED)
    else Balance Insufficient
      PayAPI-->>OrderAPI: PAY:PAYMENT_FAILED
      PayAPI-->>InvenAPI: PAY:PAYMENT_FAILED
      OrderAPI->>OrderAPI: Update order (CANCELLED)
      InvenAPI->>InvenAPI: Release stock (COMPENSATING)
    end
  else Stock Unavailable
    InvenAPI-->>OrderAPI: INVEN:STOCK_FAILED
    OrderAPI->>OrderAPI: Update order (CANCELLED)
  end
```

---

## Final Directory Structure

```
module_federation/
├── pnpm-workspace.yaml                 # NEW - monorepo workspace
├── package.json                        # MODIFIED - root workspace scripts
├── tsconfig.base.json                  # NEW - shared TS config
│
├── shared/                             # NEW - shared infrastructure
│   ├── event-bus/
│   │   ├── package.json
│   │   └── src/index.ts                # EventEmitter-based Kafka simulation
│   ├── pbc-sdk/
│   │   ├── package.json
│   │   └── src/index.ts                # window.__PBC_SDK__ + postMessage
│   └── types/
│       ├── package.json
│       └── src/events.ts               # Shared event type definitions
│
├── shell/                              # NEW - Host app (MF Container)
│   ├── package.json
│   ├── rsbuild.config.ts
│   ├── module-federation.config.ts     # remotes: order_ui, inventory_ui, payment_ui
│   └── src/
│       ├── index.tsx
│       ├── bootstrap.tsx
│       └── App.tsx                     # Composes all PBC UIs
│
├── pbcs/
│   ├── order/
│   │   ├── pbc-contract.json           # produces/consumes declarations
│   │   ├── api/
│   │   │   ├── package.json
│   │   │   └── src/
│   │   │       ├── index.ts            # Express server port 4001
│   │   │       ├── routes/orders.ts    # POST /orders endpoint
│   │   │       └── handlers/           # Event consumer handlers
│   │   │           ├── on-payment-completed.ts
│   │   │           ├── on-payment-failed.ts
│   │   │           └── on-stock-failed.ts
│   │   ├── ui/
│   │   │   ├── package.json
│   │   │   ├── rsbuild.config.ts       # port 3001
│   │   │   ├── module-federation.config.ts
│   │   │   └── src/
│   │   │       ├── index.tsx
│   │   │       ├── bootstrap.tsx
│   │   │       └── components/OrderPanel.tsx
│   │   └── db/
│   │       ├── schema.ts               # orders table (Drizzle)
│   │       └── index.ts                # DB connection + migration
│   │
│   ├── inventory/
│   │   ├── pbc-contract.json
│   │   ├── api/
│   │   │   ├── package.json
│   │   │   └── src/
│   │   │       ├── index.ts            # Express server port 4002
│   │   │       ├── routes/inventory.ts
│   │   │       └── handlers/
│   │   │           ├── on-order-created.ts
│   │   │           └── on-payment-failed.ts
│   │   ├── ui/
│   │   │   ├── package.json
│   │   │   ├── rsbuild.config.ts       # port 3002
│   │   │   ├── module-federation.config.ts
│   │   │   └── src/
│   │   │       ├── index.tsx
│   │   │       ├── bootstrap.tsx
│   │   │       └── components/InventoryPanel.tsx
│   │   └── db/
│   │       ├── schema.ts               # inventory table (Drizzle)
│   │       └── index.ts
│   │
│   └── payment/
│       ├── pbc-contract.json
│       ├── api/
│       │   ├── package.json
│       │   └── src/
│       │       ├── index.ts            # Express server port 4003
│       │       ├── routes/payment.ts
│       │       └── handlers/
│       │           └── on-stock-reserved.ts
│       ├── ui/
│       │   ├── package.json
│       │   ├── rsbuild.config.ts       # port 3003
│       │   ├── module-federation.config.ts
│       │   └── src/
│       │       ├── index.tsx
│       │       ├── bootstrap.tsx
│       │       └── components/PaymentPanel.tsx
│       └── db/
│           ├── schema.ts               # wallets + transactions (Drizzle)
│           └── index.ts
│
└── src/                                # KEEP as-is (original MF demo reference)
```

---

## Step-by-Step Implementation Details

### Step 1 - Contracts and Scaffolding

**Goal:** Create the monorepo structure, all directories, and `pbc-contract.json` files.

**Key files to create/modify:**

- `pnpm-workspace.yaml` - define workspace packages:
  - `shell`, `shared/*`, `pbcs/*/api`, `pbcs/*/ui`

- Root `package.json` - add workspace-level scripts:
  - `dev:shell`, `dev:order-ui`, `dev:inventory-ui`, `dev:payment-ui`
  - `dev:order-api`, `dev:inventory-api`, `dev:payment-api`
  - `dev:all` (concurrently run everything)

- **`pbcs/order/pbc-contract.json`**:
  - `api_routes`: `POST /orders`, `GET /orders/:id`
  - `ui_ports`: `OrderPanel`
  - `business_events.produces`: `ORDER:ORDER_CREATED`, `ORDER:ORDER_FAILED`
  - `business_events.consumes`: `PAY:PAYMENT_COMPLETED`, `INVEN:STOCK_FAILED`, `PAY:PAYMENT_FAILED`

- **`pbcs/inventory/pbc-contract.json`**:
  - `api_routes`: `GET /inventory`, `POST /inventory/seed`
  - `ui_ports`: `InventoryPanel`
  - `business_events.produces`: `INVEN:STOCK_RESERVED`, `INVEN:STOCK_FAILED`, `INVEN:STOCK_RELEASED`
  - `business_events.consumes`: `ORDER:ORDER_CREATED`, `PAY:PAYMENT_FAILED`

- **`pbcs/payment/pbc-contract.json`**:
  - `api_routes`: `GET /wallets/:userId`, `POST /wallets/seed`
  - `ui_ports`: `PaymentPanel`
  - `business_events.produces`: `PAY:PAYMENT_COMPLETED`, `PAY:PAYMENT_FAILED`
  - `business_events.consumes`: `INVEN:STOCK_RESERVED`

- Scaffold empty `package.json` for each sub-package (api, ui)
- Create `rsbuild.config.ts` + `module-federation.config.ts` for each ui/ and shell/

**Port allocation:**
- Shell (host): **3000**
- Order UI: **3001** (reuse existing)
- Inventory UI: **3002**
- Payment UI: **3003**
- Order API: **4001**
- Inventory API: **4002**
- Payment API: **4003**

---

### Step 2 - Database Layer

**Goal:** Drizzle ORM schemas with SQLite (better-sqlite3) for local development. Each PBC gets its own `.db` file (database-per-service isolation).

**Dependencies per api/ package:** `drizzle-orm`, `better-sqlite3`, `drizzle-kit`

- **`pbcs/order/db/schema.ts`** - `orders` table:
  - `id` (text, UUID, PK)
  - `userId` (text)
  - `productId` (text)
  - `quantity` (integer)
  - `totalAmount` (real)
  - `status` (text: `PENDING` | `COMPLETED` | `CANCELLED`)
  - `reason` (text, nullable - cancellation reason)
  - `createdAt`, `updatedAt` (integer, timestamps)

- **`pbcs/inventory/db/schema.ts`** - `inventory` table:
  - `id` (text, UUID, PK)
  - `productId` (text, unique)
  - `productName` (text)
  - `stock` (integer)
  - `reservedStock` (integer, default 0)
  - `updatedAt` (integer)

- **`pbcs/payment/db/schema.ts`** - `wallets` + `transactions` tables:
  - `wallets`: `id`, `userId` (unique), `balance` (real)
  - `transactions`: `id`, `walletId`, `orderId`, `amount`, `type` (`DEBIT`/`CREDIT`), `status` (`SUCCESS`/`FAILED`), `createdAt`

---

### Step 3 - Backend API and Choreography Logic

**Goal:** Express servers with event-driven Saga handlers.

**Shared Event Bus** (`shared/event-bus/src/index.ts`):
- Singleton `EventEmitter` that simulates Kafka
- `emit(topic, payload)` and `on(topic, handler)` with typed events
- Adds artificial async delay to simulate network latency
- Logs all events for observability

**Order API** (`pbcs/order/api/`):
- `POST /orders` - creates order, emits `ORDER:ORDER_CREATED`
- `GET /orders/:id` - retrieve order status
- Consumer handlers:
  - `on-payment-completed.ts` - set status to `COMPLETED`
  - `on-stock-failed.ts` - set status to `CANCELLED`, reason: "Insufficient stock"
  - `on-payment-failed.ts` - set status to `CANCELLED`, reason: "Payment failed"

**Inventory API** (`pbcs/inventory/api/`):
- `GET /inventory` - list all products
- `POST /inventory/seed` - seed sample products
- Consumer handlers:
  - `on-order-created.ts` - check stock, reserve if available (emit `STOCK_RESERVED`), else emit `STOCK_FAILED`
  - `on-payment-failed.ts` - release reserved stock (compensating), emit `STOCK_RELEASED`

**Payment API** (`pbcs/payment/api/`):
- `GET /wallets/:userId` - check balance
- `POST /wallets/seed` - seed user wallets
- Consumer handlers:
  - `on-stock-reserved.ts` - check balance, deduct if sufficient (emit `PAYMENT_COMPLETED`), else emit `PAYMENT_FAILED`

**Gateway/Aggregator** (`shared/event-bus/`):
- All 3 API servers import the same EventBus singleton
- For local dev, they run in a single process via a `dev-server.ts` orchestrator, OR each registers with a shared IPC EventBus

---

### Step 4 - UI Layer (Micro-frontends)

**Goal:** React micro-frontends exposed via Module Federation, communicating through `window.__PBC_SDK__`.

**PBC SDK** (`shared/pbc-sdk/src/index.ts`):
- Attaches to `window.__PBC_SDK__`
- Methods: `callAPI(pbc, method, path, body)`, `subscribe(eventType, callback)`, `emit(eventType, payload)`
- Internal transport: `postMessage` for cross-MF events, `fetch` wrapped inside SDK for API calls
- UI components NEVER use `fetch` directly

**Shell App** (`shell/`):
- Host MF container that loads 3 remotes: `order_ui`, `inventory_ui`, `payment_ui`
- Injects `window.__PBC_SDK__` on bootstrap
- Layout: Dashboard with 3 panels (Order, Inventory, Payment) side by side
- Listens to `PBC_EVENT` messages to update a shared event log/timeline

**Order UI** (`pbcs/order/ui/`):
- `OrderPanel`: Form to create orders (select product, quantity)
- Calls `__PBC_SDK__.callAPI('order', 'POST', '/orders', {...})` to initiate checkout
- Subscribes to order status updates, shows real-time status badge (PENDING -> COMPLETED/CANCELLED)

**Inventory UI** (`pbcs/inventory/ui/`):
- `InventoryPanel`: Displays product list with stock levels
- Auto-refreshes when receiving `INVEN:STOCK_RESERVED` or `INVEN:STOCK_RELEASED` events
- Seed button to populate initial inventory

**Payment UI** (`pbcs/payment/ui/`):
- `PaymentPanel`: Shows user wallet balance and transaction history
- Auto-refreshes on `PAY:PAYMENT_COMPLETED` or `PAY:PAYMENT_FAILED`
- Seed button to populate initial wallet balance

---

## Key Technical Decisions

- **Database**: SQLite via `better-sqlite3` for zero-config local dev (no external DB server needed). Each PBC uses a separate `.db` file in its `db/` folder.
- **Event Bus**: Node.js `EventEmitter` singleton simulating Kafka topics. All API servers connect to the same bus instance. For local dev, a single `dev-server.ts` boots all 3 APIs in one process so they share the EventEmitter in-memory.
- **Module Federation**: Each PBC UI is an independent Rsbuild MF remote. The Shell is the MF host consuming all remotes.
- **Existing code**: The current `src/` folder is preserved as reference but the new architecture lives in `shell/` and `pbcs/`.
