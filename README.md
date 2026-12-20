# Product CRUD API with Playwright API tests

A small REST API for products (create, read, update, delete) built with Node.js, Express and MongoDB (Mongoose), tested with Playwright's API testing.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/products` | Create a product |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Get one product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## What the tests cover (`tests/product-api.spec.ts`)

Functional, schema validation, integration (create, read, update flow), negative cases (missing or invalid ids) and data validation (required fields, defaults).

## Run it

1. `npm ci`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your own MongoDB database.
3. `npm test` starts the server and runs the tests. `npm run test:report` opens the HTML report.
