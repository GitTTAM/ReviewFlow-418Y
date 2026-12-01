// Tasfiah: US-05 / US-09 / UI-02 browser tests.
import { test, expect } from "@playwright/test";

async function signInAsHR(page) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("hr@example.test");
  await page.getByLabel("Password", { exact: true }).fill("ReviewFlow!2026");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login$/);
  await page.goto("/hr/forms");
  await expect(page.getByRole("heading", { name: "Review forms." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Team growth review" })).toBeVisible();
}

// US-05
test("US-05: HR can create a form with text and dropdown questions", async ({ page }) => {
  await signInAsHR(page);
  await page.getByRole("button", { name: "Create Form", exact: true }).click();
  await page.getByLabel("Form name", { exact: true }).fill("Browser Test Form");
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByLabel("Question text").fill("Employee feedback");
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByLabel("Question text").nth(1).fill("Performance rating");
  await page.getByLabel("Question type").nth(1).selectOption("dropdown");
  await page.getByLabel("Dropdown options (one per line)").fill("Good\nAverage\nPoor");
  await page.getByRole("button", { name: "Save form", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Review form created successfully.");
  await expect(page.getByRole("heading", { name: "Browser Test Form" })).toBeVisible();
  await page.reload();

  const form = page.locator("section.card").filter({
    has: page.getByRole("heading", { name: "Browser Test Form", exact: true }),
  });

  await form.getByRole("link", { name: "Inspect form" }).click();
  await expect(form).toContainText("Employee feedback");
  await expect(form).toContainText("Good, Average, Poor");
});

// US-09
test("US-09: HR can edit unused forms but not already in use forms", async ({ page }) => {
  await signInAsHR(page);

  const inUse = page.locator("section.card").filter({
    has: page.getByRole("heading", { name: "Team growth review", exact: true }),
  });

  await expect(inUse.getByRole("button", { name: "Edit Form" })).toBeDisabled();

  const unused = page.locator("section.card").filter({
    has: page.getByRole("heading", { name: "Unused practice form", exact: true }),
  });

  await unused.getByRole("button", { name: "Edit Form" }).click();
  await page.getByLabel("Form name", { exact: true }).fill("Browser Updated Form");
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByLabel("Question text").last().fill("What can be improved?");
  await page.getByRole("button", { name: "Save form", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Review form updated successfully.");
  await page.reload();

  const updated = page.locator("section.card").filter({
    has: page.getByRole("heading", { name: "Browser Updated Form", exact: true }),
  });

  await updated.getByRole("link", { name: "Inspect form" }).click();
  await expect(updated).toContainText("What can be improved?");
});

test("US-05: Validation errors preserve typed entries", async ({ page }) => {
  await signInAsHR(page);
  await page.getByRole("button", { name: "Create Form", exact: true }).click();
  await page.getByRole("button", { name: "Add question" }).click();
  await page.getByLabel("Question text").fill("Employee feedback");
  await page.getByRole("button", { name: "Save form", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Enter a form name");
  await expect(page.getByLabel("Question text")).toHaveValue("Employee feedback");
  await page.getByLabel("Form name", { exact: true }).fill("Validation Test");
  await page.getByLabel("Question type").selectOption("dropdown");
  await page.getByRole("button", { name: "Save form", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Dropdown questions need distinct nonempty options.",
  );
  await expect(page.getByLabel("Form name", { exact: true })).toHaveValue("Validation Test");
  await expect(page.getByLabel("Question text")).toHaveValue("Employee feedback");
  await page.getByRole("button", { name: "Remove question" }).click();
  await page.getByRole("button", { name: "Save form", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Add at least one question.");
});
