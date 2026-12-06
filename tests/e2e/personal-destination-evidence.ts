import {
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

export const personalPhone = { width: 390, height: 844 };

export async function openPersonalDestinationByKeyboard(
  page: Page,
  name: "Messages" | "Notices" | "Search",
) {
  const boards = page.getByRole("button", { name: "Boards pane", exact: true });
  await boards.press("Enter");
  await page
    .getByRole("navigation", { name: "Main destinations", exact: true })
    .getByRole("button", { name, exact: true })
    .press("Enter");
  await expect(
    page.getByRole("heading", { level: 1, name, exact: true }),
  ).toBeVisible();
}

export async function focusedPhoneAction(target: Locator) {
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport({ ratio: 1 });
  const focus = await target.evaluate((node) => {
    const style = getComputedStyle(node);
    const { x, y, width, height } = node.getBoundingClientRect();
    return {
      x,
      y,
      width,
      height,
      visible: node.matches(":focus-visible"),
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
      outlineOffset: parseFloat(style.outlineOffset),
    };
  });
  expect(focus.visible).toBe(true);
  expect(focus.outlineStyle).toBe("solid");
  expect(focus.outlineWidth).toBeGreaterThanOrEqual(2);
  const edge = focus.outlineWidth + focus.outlineOffset;
  expect(focus.x).toBeGreaterThanOrEqual(edge);
  expect(focus.x + focus.width + edge).toBeLessThanOrEqual(personalPhone.width);
  expect(focus.y).toBeGreaterThanOrEqual(edge);
  expect(focus.y + focus.height + edge).toBeLessThanOrEqual(
    personalPhone.height,
  );
  return focus;
}

export async function flatPersonalRow(row: Locator) {
  await expect(row).toHaveCSS("box-shadow", "none");
  await expect(row).toHaveCSS("border-top-width", "0px");
  await expect(row).toHaveCSS("border-bottom-width", "0px");
}

export async function personalScreen(page: Page, info: TestInfo, name: string) {
  await info.attach(`${name}.png`, {
    body: await page.screenshot(),
    contentType: "image/png",
  });
}
