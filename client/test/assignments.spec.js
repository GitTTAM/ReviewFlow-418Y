// Ahmet: US-06 / US-10 / UI-05 browser checks.
// Uses Casey only, so Jordan's review stays with Matt for the other browser tests.
import { test, expect } from "@playwright/test";

async function signInAsHR(page) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("hr@example.test");
  await page.getByLabel("Password", { exact: true }).fill("ReviewFlow!2026");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login$/);
  await page.goto("/hr/assignments");
  await expect(page.getByRole("heading", { name: "Review assignments." })).toBeVisible();
  // The page heading appears before the asynchronous review list is ready.
  await expect(page.getByRole("heading", { name: "Current reviews", exact: true })).toBeVisible();
}

test("US-06 / UI-05: missing choices and duplicates show errors and keep the choices", async ({
  page,
}) => {
  await signInAsHR(page);
  const rowsBefore = await page.locator("tbody tr").count();
  await page.getByLabel("Employee", { exact: true }).selectOption({ label: "Jordan Demo" });
  await page.getByRole("button", { name: "Assign review" }).click();
  await expect(page.getByRole("alert")).toContainText("Choose an employee, a manager, and a form.");
  await expect(page.getByLabel("Employee", { exact: true })).toHaveValue(/[a-f0-9]{24}/);

  await page.getByLabel("Manager", { exact: true }).selectOption({ label: "Matt Demo" });
  await page.getByLabel("Review form").selectOption({ label: "Team growth review" });
  await page.getByRole("button", { name: "Assign review" }).click();
  await expect(page.getByRole("alert")).toContainText("already has an active review");
  await expect(page.locator("tbody tr")).toHaveCount(rowsBefore);
});

test("US-06 + US-10 / UI-05: HR assigns Casey, then reassigns the review to Riley", async ({
  page,
}) => {
  await signInAsHR(page);
  await page.getByLabel("Employee", { exact: true }).selectOption({ label: "Casey Demo" });
  await page.getByLabel("Manager", { exact: true }).selectOption({ label: "Matt Demo" });
  await page.getByLabel("Review form").selectOption({ label: "Team growth review" });
  await page.getByRole("button", { name: "Assign review" }).click();
  await expect(page.getByRole("status")).toContainText("Review assigned");

  const row = page
    .getByRole("row")
    .filter({ hasText: "Casey Demo" })
    .filter({ hasText: "Assigned" });
  await expect(row).toHaveCount(1);
  await expect(row.locator("td").nth(1)).toHaveText("Matt Demo");

  await row.getByLabel("New manager for Casey Demo").selectOption({ label: "Riley Demo" });
  await row.getByRole("button", { name: "Reassign Casey Demo" }).click();
  await expect(page.getByRole("status")).toContainText("Review reassigned");
  const moved = page
    .getByRole("row")
    .filter({ hasText: "Casey Demo" })
    .filter({ hasText: "Assigned" });
  await expect(moved.locator("td").nth(1)).toHaveText("Riley Demo");

  // Completed reviews have no reassign button.
  const completed = page.getByRole("row").filter({ hasText: "Taylor Demo" });
  await expect(completed.getByRole("button")).toHaveCount(0);
});
