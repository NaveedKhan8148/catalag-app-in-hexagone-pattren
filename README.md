# Catalog App — TypeScript + Hexagonal Architecture

## Quick start (2 terminals)

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run dev
```
API → http://localhost:3001

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev
```
UI → http://localhost:5173

---

## Folder structure

```
catalog-ts/
│
├── README.md
│
├── backend/
│   ├── package.json          ← express, cors + ts-node, typescript, @types/*
│   ├── tsconfig.json
│   └── src/
│       ├── server.ts                             ← Express entry point
│       ├── service-context.ts                    ← Wires adapters → engine
│       │
│       ├── engine/                               ← PURE DOMAIN (zero npm deps)
│       │   ├── index.ts                          ← Barrel export
│       │   ├── types.ts                          ← Product, Unit, Category, CommandResult
│       │   ├── catalog.repository.port.ts        ← TypeScript interface (the port)
│       │   ├── service-context.ts                ← ServiceContext interface
│       │   └── commands/
│       │       ├── create-product.command.ts
│       │       ├── update-product.command.ts
│       │       └── delete-product.command.ts
│       │
│       ├── adapters/
│       │   ├── in-memory.repository.ts           ← Implements port, data in RAM
│       │   └── factory.adapter.ts                ← Singleton factory
│       │
│       ├── handlers/
│       │   └── catalog-crud.ts                   ← Thin Express handlers
│       │
│       └── routes/
│           └── catalog.routes.ts
│
└── frontend/
    ├── package.json           ← react, react-dom + vite, typescript, @types/*
    ├── tsconfig.json
    ├── tsconfig.node.json     ← For vite.config.ts
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── types.ts                              ← Shared domain types
        ├── styles.css
        │
        ├── api/
        │   └── catalog.api.ts                   ← Typed fetch wrapper
        │
        ├── hooks/
        │   └── useCatalog.ts                    ← Typed state hook
        │
        └── components/
            ├── ProductTable.tsx
            ├── ProductForm.tsx
            └── Toast.tsx
```

---

## Packages summary

### Backend (5 packages total)
| Package | Type | Purpose |
|---------|------|---------|
| `express` | dep | HTTP server |
| `cors` | dep | Allow Vite dev server to call API |
| `typescript` | devDep | TypeScript compiler |
| `ts-node` | devDep | Run `.ts` files directly in dev |
| `@types/express` | devDep | Express type definitions |
| `@types/cors` | devDep | CORS type definitions |
| `@types/node` | devDep | Node.js type definitions |

### Frontend (4 packages total)
| Package | Type | Purpose |
|---------|------|---------|
| `react` | dep | UI library |
| `react-dom` | dep | React DOM renderer |
| `vite` | devDep | Dev server + bundler |
| `@vitejs/plugin-react` | devDep | React + Fast Refresh for Vite |
| `typescript` | devDep | TypeScript compiler |
| `@types/react` | devDep | React type definitions |
| `@types/react-dom` | devDep | React DOM type definitions |

---

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /organizations/:orgId/catalogs | List all active products |
| GET | /organizations/:orgId/catalogs/:id | Get one product |
| POST | /organizations/:orgId/catalogs | Create product |
| PUT | /organizations/:orgId/catalogs/:id | Update product |
| DELETE | /organizations/:orgId/catalogs/:id | Soft-delete product |

Default org: `ORG-001`

---

## Swapping to a real database

1. Create `backend/src/adapters/dynamodb.repository.ts` implementing `CatalogRepositoryPort`
2. In `backend/src/adapters/factory.adapter.ts`, change one line:
```ts
// Before
const repo: CatalogRepositoryPort = new InMemoryCatalogRepository();
// After
const repo: CatalogRepositoryPort = new DynamoDBCatalogRepository();
```
TypeScript will error at compile time if your new adapter doesn't implement the full port interface.