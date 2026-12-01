import { test, expect } from "@playwright/test";

async function signIn(page, email) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("ReviewFlow!2026");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

// A complete fictional PDF built in memory; no supplied PDFs enter the repository.
function samplePDF() {
  const drawing = "BT /F1 12 Tf 30 100 Td (ReviewFlow fictional signed review) Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(drawing)} >>\nstream\n${drawing}\nendstream`,
  ];
  let content = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(content));
    content += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(content);
  content += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  content += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");
  content += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(content);
}

test("US-03: empty, completed without PDF, and completed with authorized PDF", async ({
  browser,
}) => {
  for (const [email, state] of [
    ["jordan.employee@example.test", "empty"],
    ["casey.employee@example.test", "no-pdf"],
    ["taylor.employee@example.test", "pdf"],
    ["matt.manager@example.test", "no-pdf"],
  ]) {
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      await signIn(page, email);
      await page.getByRole("link", { name: "My results", exact: true }).click();
      if (state === "empty") {
        await expect(page.getByText("No completed review yet.")).toBeVisible();
        continue;
      }
      await expect(page.getByRole("link", { name: "Read result", exact: true })).toBeVisible();
      if (state === "pdf") {
        const href = await page
          .getByRole("link", { name: "Open PDF", exact: true })
          .getAttribute("href");
        const response = await page.request.get(href);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toBe("application/pdf");
        expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
      } else {
        await expect(page.getByText("No PDF attached", { exact: true })).toBeVisible();
      }
      await page.getByRole("link", { name: "Read result", exact: true }).click();
      await expect(page.getByText("Completed answers are locked.", { exact: false })).toBeVisible();
      await expect(page.getByLabel("Upload a signed PDF")).toHaveCount(0);
    } finally {
      await context.close();
    }
  }
});

test("US-07: completed-only HR upload, invalid file, failed-save retry, and private download", async ({
  page,
  browser,
}) => {
  await signIn(page, "hr@example.test");
  await page.getByRole("link", { name: "Assignments", exact: true }).click();
  await page
    .getByRole("row")
    .filter({ hasText: "Jordan Demo" })
    .getByRole("link", { name: "Read review" })
    .click();
  await expect(page.getByText("Read-only draft preview.", { exact: false })).toBeVisible();
  await expect(page.getByLabel("Upload a signed PDF")).toHaveCount(0);

  await page.getByRole("link", { name: "Assignments", exact: true }).click();
  await page
    .getByRole("row")
    .filter({ hasText: "Casey Demo" })
    .filter({ hasText: "Completed" })
    .getByRole("link", { name: "Read review" })
    .click();
  const recordURL = page.url();
  const input = page.getByLabel("Upload a signed PDF");
  await input.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Not a PDF"),
  });
  await page.getByRole("button", { name: "Upload PDF", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Choose a valid PDF file.");

  const bytes = samplePDF();
  await input.setInputFiles({
    name: "signed-demo.pdf",
    mimeType: "application/pdf",
    buffer: bytes,
  });
  await page.route(
    "**/api/reviews/*/pdf",
    (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ message: "Simulated PDF save failure. Try again." }),
      }),
    { times: 1 },
  );
  await page.getByRole("button", { name: "Upload PDF", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Simulated PDF save failure");
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(input).toHaveValue(/signed-demo\.pdf$/);

  await page.getByRole("button", { name: "Upload PDF", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("PDF uploaded.");
  const download = page.getByRole("link", { name: "Open signed PDF", exact: true });
  await expect(download).toBeVisible();
  await expect(input).toHaveCount(0);
  const href = await download.getAttribute("href");
  expect((await page.request.get(href)).status()).toBe(200);

  const employeeContext = await browser.newContext();
  const unrelatedContext = await browser.newContext();
  try {
    const employee = await employeeContext.newPage();
    await signIn(employee, "casey.employee@example.test");
    await employee.getByRole("link", { name: "My results", exact: true }).click();
    await expect(employee.getByRole("link", { name: "Open PDF", exact: true })).toHaveAttribute(
      "href",
      href,
    );
    const response = await employee.request.get(href);
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toBe("no-store");
    expect(await response.body()).toEqual(bytes);

    const unrelated = await unrelatedContext.newPage();
    await signIn(unrelated, "jordan.employee@example.test");
    expect((await unrelated.request.get(href)).status()).toBe(403);
    await unrelated.goto(recordURL);
    await expect(
      unrelated.getByRole("heading", { name: "This review is unavailable." }),
    ).toBeVisible();
  } finally {
    await employeeContext.close();
    await unrelatedContext.close();
  }
});
