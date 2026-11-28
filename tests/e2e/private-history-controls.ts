import type { Page } from "@playwright/test";

export async function openPrivateHistoryDetails(
  page: Page,
  name = "Private history details",
) {
  const summary = page.getByLabel(name, { exact: true });
  if (!(await summary.evaluate((node) => node.closest("details")?.open)))
    await summary.click();
}
