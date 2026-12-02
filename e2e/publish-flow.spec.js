import { test, expect, devices } from "@playwright/test";

// Two viewports keep each run at 4 auth requests (register + log in per
// viewport), under the server's limit of 5 per 10 minutes per IP.
const viewports = [
  { name: "mobile", viewport: devices["iPhone 13"].viewport },
  { name: "desktop", viewport: { width: 1280, height: 800 } },
];

for (const viewport of viewports) {
  test.describe(`publish flow ${viewport.name}`, () => {
    test.use({ viewport: viewport.viewport });

    test("a new user can register, publish, log out and log back in", async ({ page }) => {
      const runId = Date.now();
      const email = `e2e-${viewport.name}-${runId}@example.com`;
      const displayName = `E2E Tester ${viewport.name} ${runId}`;
      const password = "correcthorse";
      const title = `Hello from ${viewport.name} (${runId})`;

      // Register through the UI: this signs the user in and lands on the feed.
      await page.goto("http://localhost:5173/register");
      await page.getByLabel("Display name").fill(displayName);
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill(password);
      await page.getByRole("button", { name: "Register" }).click();

      await expect(page).toHaveURL("http://localhost:5173/");
      await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();

      // Publish a post; the feed shows it with its author.
      await page.getByRole("link", { name: "Write", exact: true }).click();
      await page.getByLabel("Title").fill(title);
      await page.getByLabel("Body").fill("Published end to end.");
      await page.getByRole("button", { name: "Publish" }).click();

      await expect(page).toHaveURL("http://localhost:5173/");
      const card = page.getByRole("listitem").filter({
        has: page.getByRole("heading", { name: title }),
      });
      await expect(card).toBeVisible();
      await expect(card.getByText(`By ${displayName}`)).toBeVisible();

      // Log out: the signed-out links come back and Write disappears.
      await page.getByRole("button", { name: "Log out" }).click();
      await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Write", exact: true })).toHaveCount(0);

      // Log back in with the same account.
      await page.getByRole("link", { name: "Log in" }).click();
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill(password);
      await page.getByRole("button", { name: "Log In" }).click();

      await expect(page).toHaveURL("http://localhost:5173/");
      await expect(page.getByText(`Signed in as ${displayName}`)).toBeVisible();
    });
  });
}
