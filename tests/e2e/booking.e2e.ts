import { test, expect } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Booking flow", () => {
  test("book an appointment via public page", async ({ page }) => {
    const workspaceId = "test-workspace-id";
    const email = `e2e-${Date.now()}@example.com`;
    const password = "TestPass123!";

    // Register and login via API
    await page.request.post("/api/auth/register", {
      data: { email, password },
    });
    const loginRes = await page.request.post("/api/auth/login", {
      data: { email, password },
    });
    expect(loginRes.ok()).toBe(true);
    const { token, workspaceId: wsId } = await loginRes.json();

    // Set localStorage
    await page.goto("/");
    await page.evaluate(
      ([t, w]) => {
        localStorage.setItem("appointly_token", t);
        localStorage.setItem("appointly_workspace", w);
      },
      [token, wsId]
    );

    // Add availability
    await page.request.post("/api/availability", {
      data: { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
    });

    // Navigate to public booking page
    await page.goto(`/book/${wsId}`);
    await expect(page.getByRole("heading", { name: /book an appointment/i })).toBeVisible();

    // Fill and submit booking form
    await page.getByLabel(/your name/i).fill("John Doe");
    await page.getByLabel(/your email/i).fill("john@example.com");
    await page.getByLabel(/date and time/i).fill("2026-12-25T10:00");

    await page.getByRole("button", { name: /book appointment/i }).click();

    // Should show success
    await expect(page.getByText(/booking confirmed/i)).toBeVisible();
  });

  test("booking page shows error for missing fields", async ({ page }) => {
    await page.goto("/book/test-workspace-id");

    await page.getByRole("button", { name: /book appointment/i }).click();

    await expect(page.getByText(/all fields are required/i)).toBeVisible();
  });
});
