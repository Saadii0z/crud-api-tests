import { expect, test } from "@playwright/test";

const isIsoDate = (value: unknown) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

const expectProductSchema = (product: Record<string, unknown>) => {
  expect(product._id).toEqual(expect.any(String));
  expect(product.name).toEqual(expect.any(String));
  expect(product.quatity).toEqual(expect.any(Number));
  expect(product.price).toEqual(expect.any(Number));

  if (product.image !== undefined && product.image !== null) {
    expect(product.image).toEqual(expect.any(String));
  }

  expect(isIsoDate(product.createdAt)).toBeTruthy();
  expect(isIsoDate(product.updatedAt)).toBeTruthy();
};

test.describe.serial("Product API", () => {
  let productId = "";
  const createdProductName = `Playwright Product ${Date.now()}`;

  test.describe("Functional Testing", () => {
    test("GET / returns the welcome message", async ({ request }) => {
      const response = await request.get("/");

      expect(response.ok()).toBeTruthy();
      await expect(response.text()).resolves.toContain("Node API server");
    });

    test("POST /api/products creates a product", async ({ request }) => {
      const response = await request.post("/api/products", {
        data: {
          name: createdProductName,
          quatity: 5,
          price: 250,
          image: "https://example.com/product.png",
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();
      productId = body._id;

      expect(body.name).toBe(createdProductName);
      expect(body.quatity).toBe(5);
      expect(body.price).toBe(250);
      expect(body.image).toBe("https://example.com/product.png");
      expect(productId).toBeTruthy();
    });

    test("GET /api/products returns products including the created product", async ({
      request,
    }) => {
      const response = await request.get("/api/products");

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(Array.isArray(body)).toBeTruthy();
      expect(body.some((product: Record<string, unknown>) => product._id === productId)).toBeTruthy();
    });

    test("GET /api/products/:id returns the created product", async ({ request }) => {
      const response = await request.get(`/api/products/${productId}`);

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body._id).toBe(productId);
      expect(body.name).toBe(createdProductName);
    });

    test("PUT /api/products/:id updates the created product", async ({ request }) => {
      const response = await request.put(`/api/products/${productId}`, {
        data: {
          name: "Updated Playwright Product",
          quatity: 10,
          price: 300,
          image: "https://example.com/updated-product.png",
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body._id).toBe(productId);
      expect(body.name).toBe("Updated Playwright Product");
      expect(body.quatity).toBe(10);
      expect(body.price).toBe(300);
      expect(body.image).toBe("https://example.com/updated-product.png");
    });
  });

  test.describe("Schema Validation", () => {
    test("created product matches the expected schema", async ({ request }) => {
      const response = await request.get(`/api/products/${productId}`);

      expect(response.status()).toBe(200);

      const body = await response.json();
      expectProductSchema(body);
    });

    test("GET /api/products returns an array of schema-valid products", async ({ request }) => {
      const response = await request.get("/api/products");

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(Array.isArray(body)).toBeTruthy();
      expect(body.length).toBeGreaterThan(0);

      for (const product of body.slice(0, 3)) {
        expectProductSchema(product);
      }
    });
  });

  test.describe("Integration Testing", () => {
    test("create, read, update flow stays consistent across endpoints", async ({
      request,
    }) => {
      const getAfterUpdate = await request.get(`/api/products/${productId}`);
      expect(getAfterUpdate.status()).toBe(200);

      const updatedProduct = await getAfterUpdate.json();
      expect(updatedProduct.name).toBe("Updated Playwright Product");
      expect(updatedProduct.quatity).toBe(10);
      expect(updatedProduct.price).toBe(300);

      const listResponse = await request.get("/api/products");
      expect(listResponse.status()).toBe(200);

      const products = await listResponse.json();
      const matchingProduct = products.find(
        (product: Record<string, unknown>) => product._id === productId,
      );

      expect(matchingProduct).toBeTruthy();
      expect(matchingProduct.name).toBe("Updated Playwright Product");
    });
  });

  test.describe("Negative Testing", () => {
    test("GET /api/products/:id with a missing but valid id returns null", async ({
      request,
    }) => {
      const missingId = "507f1f77bcf86cd799439011";
      const response = await request.get(`/api/products/${missingId}`);

      expect(response.status()).toBe(200);
      expect(await response.json()).toBeNull();
    });

    test("PUT /api/products/:id for a missing product returns 404", async ({ request }) => {
      const missingId = "507f1f77bcf86cd799439011";
      const response = await request.put(`/api/products/${missingId}`, {
        data: {
          name: "Missing Product",
          quatity: 1,
          price: 1,
        },
      });

      expect(response.status()).toBe(404);
      await expect(response.json()).resolves.toMatchObject({
        message: "Product not found",
      });
    });

    test("DELETE /api/products/:id for a missing product returns 404", async ({
      request,
    }) => {
      const missingId = "507f1f77bcf86cd799439011";
      const response = await request.delete(`/api/products/${missingId}`);

      expect(response.status()).toBe(404);
      await expect(response.json()).resolves.toMatchObject({
        message: "Product not found",
      });
    });

    test("GET /api/products/:id with an invalid object id returns 500", async ({
      request,
    }) => {
      const response = await request.get("/api/products/not-a-valid-id");

      expect(response.status()).toBe(500);
      await expect(response.json()).resolves.toHaveProperty("message");
    });
  });

  test.describe("Data Validation", () => {
    test("POST /api/products rejects a product without a name", async ({ request }) => {
      const response = await request.post("/api/products", {
        data: {
          quatity: 2,
          price: 100,
        },
      });

      expect(response.status()).toBe(500);
      await expect(response.json()).resolves.toMatchObject({
        message: expect.stringContaining("Please enter a product name"),
      });
    });

    test("POST /api/products applies defaults when optional fields are omitted", async ({
      request,
    }) => {
      const response = await request.post("/api/products", {
        data: {
          name: `Defaults Product ${Date.now()}`,
        },
      });

      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.quatity).toBe(0);
      expect(body.price).toBe(0);

      const cleanupResponse = await request.delete(`/api/products/${body._id}`);
      expect(cleanupResponse.status()).toBe(200);
    });
  });

  test("DELETE /api/products/:id removes the created product", async ({ request }) => {
    const response = await request.delete(`/api/products/${productId}`);

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.message).toBe("Product deleted successfully");
  });
});
