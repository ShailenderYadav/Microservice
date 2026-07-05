# Microservice Assignment

This repository contains a small but complete assignment implementation:

- `product-service`: Nest.js REST API plus TCP microservice handlers for product lookup and stock updates.
- `order-service`: Nest.js REST API that creates orders by communicating with the product service.
- `client`: Next.js + TypeScript + Material UI app with a JSON-driven dynamic signup form.

The backend uses local JSON files for persistence so reviewers can run it without a database.

## Prerequisites

- Node.js 20+
- pnpm 9+

## Install

```bash
pnpm install
```

## Run locally

Open three terminals:

```bash
pnpm dev:product
pnpm dev:order
pnpm dev:client
```

Default URLs:

- Product service REST: http://localhost:3001
- Product service TCP transport: `localhost:4001`
- Order service REST: http://localhost:3002
- Client app: http://localhost:3000

You can also run all apps together:

```bash
pnpm dev
```

## Backend APIs

### Product service

```http
POST /products
GET /products
GET /products/:id
PATCH /products/:id
DELETE /products/:id
```

Example product body:

```json
{
  "name": "Keyboard",
  "description": "Mechanical keyboard",
  "sku": "KEY-001",
  "price": 2499,
  "stock": 25,
  "category": "Accessories",
  "status": "ACTIVE"
}
```

### Order service

```http
POST /orders
GET /orders
GET /orders/:id
PATCH /orders/:id/status
DELETE /orders/:id
```

Example order body:

```json
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "items": [
    {
      "productId": "paste-product-id-here",
      "quantity": 2
    }
  ]
}
```

`GET /orders` returns each order with its product details attached by calling the product microservice.

## Client behavior

The signup form is rendered from `apps/client/src/data/form-schema.ts`. Changing `fieldType` from `TEXT` to `LIST` or `RADIO`, changing labels, defaults, options, and `required` flags updates the UI and validation without changing the form component.

Submitted entries are saved to browser `localStorage` and displayed below the form.

## Build

```bash
pnpm build
```
