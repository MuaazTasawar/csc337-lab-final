import { type Page, expect, test } from "@playwright/test";

async function login(page: Page, username: string, from: string) {
  await page.goto(from);
  await expect(page).toHaveURL(/\/login\?callbackUrl=/); // the proxy sent us here
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  await login(page, "student1", "/dashboard");
  await expect(page.getByRole("heading", { name: "Hello, Student One" })).toBeVisible();

  await page.getByLabel("Equipment", { exact: true }).selectOption({ label: "Raspberry Pi 4 (3 of 3 available)" });
  await page.getByLabel("Units").fill("2");
  await page.getByRole("button", { name: "Request loan" }).click();

  const loan = page.getByRole("region", { name: "Your loans" }).getByRole("listitem");
  await expect(loan).toHaveCount(1);
  await expect(loan).toContainText("Raspberry Pi 4");
  await expect(loan).toContainText("2 units");
  await expect(loan).toContainText("Pending"); // "Sending" until the API confirms it

  // It is stored, not only drawn: still there after a reload.
  await page.reload();
  await expect(loan).toContainText("Raspberry Pi 4");

  // One unit is left, so asking for two more breaks the rule.
  await page.getByLabel("Equipment", { exact: true }).selectOption("4");
  await page.getByLabel("Units").fill("2");
  await page.getByRole("button", { name: "Request loan" }).click();
  await expect(page.getByRole("form").getByRole("alert")).toContainText("Not enough units left: you asked for 2, but 1 of 3 is available.");
  await expect(loan).toHaveCount(1);
});

test("students are kept out of the staff desk and staff are let in", async ({ page, request }) => {
  expect((await request.get("/api/staff/bookings")).status()).toBe(401);

  await login(page, "student1", "/staff");
  await expect(page).toHaveURL(/\/dashboard\?denied=staff/);
  // The Route Handler checks the role itself: the proxy does not guard /api.
  expect((await page.request.get("/api/staff/bookings")).status()).toBe(403);

  await page.context().clearCookies();
  await login(page, "staff1", "/staff");
  await expect(page.getByRole("heading", { name: "Staff desk" })).toBeVisible();
  expect((await page.request.get("/api/staff/bookings")).status()).toBe(200);
});
