import { test, expect } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Authentication", () => {
  test("register via API then access dashboard", async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;
    const password = "TestPass123!";

    // Register via API
    const regRes = await page.request.post("/api/auth/register", {
      data: { email, password },
    });
    expect(regRes.ok()).toBe(true);
    const regBody = await regRes.json();
    expect(regBody.token).toBeTruthy();
    expect(regBody.workspaceId).toBeTruthy();

    // Set token in localStorage
    await page.goto("/");
    await page.evaluate(
      ([token, workspaceId]) => {
        localStorage.setItem("appointly_token", token);
        localStorage.setItem("appointly_workspace", workspaceId);
      },
      [regBody.token, regBody.workspaceId]
    );

    // Navigate to dashboard
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Dashboard/i })).toBeVisible();
  });

  test("dashboard shows auth prompt when not logged in", async ({ page }) => {
    await page.goto("/dashboard");
    // Should show login/connect prompt or redirect
    await expect(
      page.getByText(/sign in|connect|login/i).first()
    ).toBeVisible();
  });
});
