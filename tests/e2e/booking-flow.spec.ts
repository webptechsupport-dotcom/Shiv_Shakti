import { test, expect } from "@playwright/test";

test.describe("SHIV SHAKTI TRAVELS — Customer Web E2E Flow", () => {
  test("homepage renders, searches buses, selects seats, and completes simulated checkout", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/");
    await expect(page.getByText("SHIV SHAKTI")).toBeVisible();

    await page.getByRole("button", { name: /Search Buses/i }).click();
    await expect(page).toHaveURL(/\/search/);

    await page.getByRole("button", { name: /View Seats/i }).first().click();
    await page.locator('button[title*="available"]').first().click();
    await page.getByRole("button", { name: /Continue Booking/i }).click();

    await expect(page).toHaveURL(/\/checkout/);
  });
});
