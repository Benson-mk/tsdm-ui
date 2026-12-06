import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  closeSettingsToWorkspace,
  openSettings,
  clickThreadTool,
} from "./navigation-ui";

const origin = "https://www.tsdm39.com";
const boardURL = `${origin}/forum.php?mod=forumdisplay&fid=5`;
const account =
  '<div id="um"><strong><a href="home.php?mod=space&uid=7">Reader Seven</a></strong></div>';
const board = `${account}<div id="ct"><h1><a href="${boardURL}">音樂討論</a></h1></div><table id="threadlisttableid">${Array.from({ length: 40 }, (_, i) => `<tbody id="normalthread_${42 + i}"><tr><th><a class="xst" href="forum.php?mod=viewthread&tid=${42 + i}">音樂筆記 ${i}：完整而很長的繁體中文討論標題與閱讀心得</a></th><td class="by"><cite>很長的繁體中文會員名稱</cite><em>2026-11-13</em></td><td class="num"><a>12</a><em>80</em></td><td class="by"><cite>Latest listener</cite><em>2026-11-15 08:30</em></td></tr></tbody>`).join("")}</table>`;
const thread = (id: string) =>
  `${account}<div id="pt"><a href="${boardURL}">音樂討論</a></div><div id="postlist"><h1 id="thread_subject">閱讀 ${id}</h1><div id="post_101"><div class="authi"><a href="home.php?mod=space&uid=9">作者</a></div><a id="postnum101">1</a><div class="pcb"><p>完整內容</p></div></div></div>`;
async function open(page: Page) {
  const requests: { url: string; method: string }[] = [];
  const built = readFileSync("dist/tsdm-ui.user.js", "utf8");
  await page.context().route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === "/__stable.js")
      return route.fulfill({
        contentType: "text/javascript; charset=utf-8",
        body: built,
      });
    if (request.isNavigationRequest())
      return route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<html><body><script src="${origin}/__stable.js"></script></body></html>`,
      });
    requests.push({ url: url.href, method: request.method() });
    const kind = url.searchParams.get("mod");
    if (kind === "forumdisplay" || kind === "viewthread")
      return route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          document:
            kind === "forumdisplay"
              ? board
              : thread(url.searchParams.get("tid")!),
        }),
      });
    return route.abort();
  });
  await page.goto(boardURL);
  await expect(page.locator(".thread-row")).toHaveCount(40);
  return requests;
}

test("B1.desktop: Board index uses the available width for flat rows and docks at 300px after selection", async ({
  page,
}, info) => {
  const requests = await open(page);
  info.annotations.push({
    type: "browser-version",
    description: page.context().browser()!.version(),
  });
  const list = page.locator("#thread-list-pane");
  const row = list.locator("[data-thread-id]").first();
  const title = row.getByRole("link", {
    name: "音樂筆記 0：完整而很長的繁體中文討論標題與閱讀心得",
    exact: true,
  });
  await expect(title).toHaveAttribute(
    "href",
    `${origin}/forum.php?mod=viewthread&tid=42`,
  );
  await expect(
    row.getByText("Latest listener · 2026-11-15 08:30"),
  ).toBeVisible();
  await expect(row.getByRole("button", { name: /12 replies/ })).toBeVisible();
  const geometry = () =>
    row.evaluate((node) => {
      const list = node.closest("#thread-list-pane")!;
      const rowBounds = node.getBoundingClientRect();
      const subject = node.querySelector(".subject")!;
      const titleBounds = subject.getBoundingClientRect();
      const latest = node.querySelector(".latest-reply")!;
      const latestBounds = latest.getBoundingClientRect();
      const style = getComputedStyle(node);
      const titleStyle = getComputedStyle(subject);
      return {
        viewport: { width: innerWidth, height: innerHeight },
        availableWidth:
          list.parentElement!.getBoundingClientRect().right -
          list.getBoundingClientRect().left,
        width: list.getBoundingClientRect().width,
        left: list.getBoundingClientRect().left,
        rowWidth: rowBounds.width,
        latestLeft: latestBounds.left,
        titleRight: titleBounds.right,
        shadow: style.boxShadow,
        background: style.backgroundColor,
        accent: getComputedStyle((node.getRootNode() as ShadowRoot).host)
          .getPropertyValue("--accent")
          .trim(),
        color: titleStyle.color,
        focusStyle: titleStyle.outlineStyle,
        focusWidth: parseFloat(titleStyle.outlineWidth),
      };
    });
  const before = await geometry();
  try {
    await info.attach("index.png", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    expect(before.width).toBe(before.availableWidth);
    expect(before.rowWidth).toBeGreaterThan(900);
    expect(before.latestLeft).toBeGreaterThan(before.titleRight);
    expect(before.shadow).toBe("none");
    await expect(page.locator(".conversation-region")).toBeHidden();
    await page
      .getByRole("button", { name: "Threads pane", exact: true })
      .click();
    await expect(list).toBeVisible();
    await title.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "閱讀 42", exact: true }),
    ).toBeVisible();
    await expect(title).toHaveAttribute("aria-current", "true");
    // Use real keyboard navigation to expose the selected row's focus outline.
    await title.focus();
    await page.keyboard.press("Tab");
    await expect(row.getByRole("button", { name: /12 replies/ })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(title).toBeFocused();
    const after = await geometry();
    await info.attach("geometry.json", {
      body: JSON.stringify({ before, after }),
      contentType: "application/json",
    });
    expect(after.width).toBe(300);
    expect(after.left).toBe(before.left);
    expect(after.background).toBe("rgb(235, 245, 232)");
    expect(after.color).toBe("rgb(0, 0, 0)");
    expect(after.focusStyle).toBe("solid");
    expect(after.focusWidth).toBeGreaterThanOrEqual(2);
    expect(
      requests.map(({ url }) => new URL(url).searchParams.get("mod")),
    ).toEqual(["forumdisplay", "viewthread"]);
  } finally {
    await info.attach("index-bounds.json", {
      body: JSON.stringify(before),
      contentType: "application/json",
    });
    await info.attach("reader.png", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    await info.attach("request-ledger.json", {
      body: JSON.stringify(requests),
      contentType: "application/json",
    });
  }
});

async function anchor(page: Page) {
  return page.locator("#thread-list-pane").evaluate((pane) => {
    const box = pane.getBoundingClientRect();
    const top = pane
      .querySelector(".board-header")!
      .getBoundingClientRect().bottom;
    const row = [
      ...pane.querySelectorAll<HTMLElement>("[data-thread-id]"),
    ].find((row) => row.getBoundingClientRect().bottom > top + 1)!;
    return {
      id: row.dataset.threadId!,
      offset: row.getBoundingClientRect().top - top,
      scrollTop: pane.scrollTop,
      viewport: { width: innerWidth, height: innerHeight },
      width: box.width,
      x: box.x,
    };
  });
}
async function expectAnchor(
  page: Page,
  before: Awaited<ReturnType<typeof anchor>>,
) {
  await expect.poll(async () => (await anchor(page)).id).toBe(before.id);
  await expect
    .poll(async () => Math.abs((await anchor(page)).offset - before.offset))
    .toBeLessThanOrEqual(1);
}
async function chooseVisible(page: Page, keyboard = false) {
  const list = page.locator("#thread-list-pane");
  const target = await list.evaluate((pane) => {
    const box = pane.getBoundingClientRect();
    const top = pane
      .querySelector(".board-header")!
      .getBoundingClientRect().bottom;
    const link = [...pane.querySelectorAll<HTMLAnchorElement>(".subject")].find(
      (link) => {
        const b = link.getBoundingClientRect();
        return b.top > top + 20 && b.bottom < box.bottom - 20;
      },
    )!;
    const b = link.getBoundingClientRect();
    return {
      id: link.closest<HTMLElement>("[data-thread-id]")!.dataset.threadId!,
      x: b.x + 10,
      y: b.y + 10,
    };
  });
  if (keyboard) {
    await page
      .locator(`[data-thread-id="${target.id}"] .subject`)
      .evaluate((node) => (node as HTMLElement).focus({ preventScroll: true }));
    await page.keyboard.press("Enter");
  } else await page.mouse.click(target.x, target.y);
  await expect(
    page.getByRole("heading", { name: `閱讀 ${target.id}`, exact: true }),
  ).toBeVisible();
  return target.id;
}

for (const keyboard of [false, true])
  test(`B1.desktop-${keyboard ? "keyboard" : "pointer"}: visible row survives opening, switching and Back without refetch`, async ({
    page,
  }, info) => {
    const requests = await open(page);
    const list = page.locator("#thread-list-pane");
    const observations = [];
    try {
      await list.evaluate((node) => {
        node.scrollTop = 850;
      });
      const before = await anchor(page);
      observations.push({ phase: "index", ...before });
      expect(Number(before.id)).toBeGreaterThan(42);
      const first = await chooseVisible(page, keyboard);
      await expectAnchor(page, before);
      const docked = await anchor(page);
      observations.push({ phase: "docked", ...docked });
      expect(docked.width).toBe(300);
      expect(docked.width).toBeLessThan(before.width);
      expect(docked.scrollTop).not.toBe(before.scrollTop);
      await expect(
        page.locator(`[data-thread-id="${first}"] .subject`),
      ).toHaveAttribute("aria-current", "true");
      await info.attach("docked.png", {
        body: await page.screenshot(),
        contentType: "image/png",
      });
      await list.evaluate((node) => {
        node.scrollTop += 300;
      });
      const switched = await anchor(page);
      await chooseVisible(page, keyboard);
      await expectAnchor(page, switched);
      await clickThreadTool(page, "Back");
      await expectAnchor(page, switched);
      await clickThreadTool(page, "Back");
      await expect(page.locator(".conversation-region")).toBeHidden();
      await expectAnchor(page, before);
      if (keyboard) await expect(list.locator(".subject:focus")).toHaveCount(1);
      const returned = await anchor(page);
      observations.push({ phase: "returned", ...returned });
      expect(returned.width).toBe(before.width);
      expect(
        requests.filter(
          (r) => new URL(r.url).searchParams.get("mod") === "forumdisplay",
        ),
      ).toHaveLength(1);
      expect(requests.every((r) => r.method === "GET")).toBe(true);
    } finally {
      await info.attach("geometry.json", {
        body: JSON.stringify(observations),
        contentType: "application/json",
      });
      await info.attach("journey.png", {
        body: await page.screenshot(),
        contentType: "image/png",
      });
      await info.attach("request-ledger.json", {
        body: JSON.stringify(requests),
        contentType: "application/json",
      });
    }
  });

for (const back of [false, true])
  test(`B1.narrow-${back ? "Back" : "Threads"}: hidden list restores the same row after 130% text reflow`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const requests = await open(page);
    const list = page.locator("#thread-list-pane");
    const observations = [];
    try {
      await list.evaluate((node) => {
        node.scrollTop = 850;
      });
      const before = await anchor(page);
      observations.push(before);
      await chooseVisible(page);
      await expect(list).toBeHidden();
      await expect(page.locator(".reading-pane")).toBeVisible();
      await openSettings(page);
      await page.getByRole("slider", { name: "Text size" }).fill("130");
      await closeSettingsToWorkspace(page);
      if (back) await clickThreadTool(page, "Back");
      else
        await page
          .getByRole("button", { name: "Threads pane", exact: true })
          .click();
      await expect(list).toBeVisible();
      await expect(page.locator(".reading-pane")).toBeHidden();
      observations.push(await anchor(page));
      await expectAnchor(page, before);
      expect(
        await list.evaluate((node) => node.scrollWidth - node.clientWidth),
      ).toBeLessThanOrEqual(1);
      expect((await anchor(page)).scrollTop).not.toBe(before.scrollTop);
      await chooseVisible(page, true);
      await expect(list).toBeHidden();
      await expect(page.locator(".reading-pane")).toBeVisible();
      await page
        .getByRole("button", { name: "Threads pane", exact: true })
        .click();
      await expectAnchor(page, before);
      expect(
        requests.filter(
          (r) => new URL(r.url).searchParams.get("mod") === "forumdisplay",
        ),
      ).toHaveLength(1);
    } finally {
      await info.attach("geometry.json", {
        body: JSON.stringify(observations),
        contentType: "application/json",
      });
      await info.attach("narrow.png", {
        body: await page.screenshot(),
        contentType: "image/png",
      });
      await info.attach("request-ledger.json", {
        body: JSON.stringify(requests),
        contentType: "application/json",
      });
    }
  });

test("B1.clipped-resize: shrinking a heavily clipped row retains the next complete row through a narrow round trip", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 905, height: 900 });
  const requests = await open(page);
  const list = page.locator("#thread-list-pane");
  const observed = [];
  try {
    await list.evaluate((node) =>
      (
        (node.getRootNode() as ShadowRoot).host as HTMLElement
      ).style.setProperty("--text-scale", "1.25"),
    );
    await list.locator('[data-thread-id="42"] .subject').click();
    await expect(
      page.getByRole("heading", { name: "閱讀 42", exact: true }),
    ).toBeVisible();
    await list.evaluate((pane) => {
      // Place the complete next row, independently of inter-row whitespace.
      const row = pane.querySelector<HTMLElement>('[data-thread-id="46"]')!;
      pane.scrollTop +=
        row.getBoundingClientRect().top -
        pane.querySelector(".board-header")!.getBoundingClientRect().bottom -
        20;
    });
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    const geometry = () =>
      list.evaluate((pane) => {
        const rect = pane.getBoundingClientRect();
        const top = pane
          .querySelector(".board-header")!
          .getBoundingClientRect().bottom;
        return {
          width: rect.width,
          scrollTop: pane.scrollTop,
          rows: ["45", "46"].map((id) => {
            const row = pane.querySelector<HTMLElement>(
              `[data-thread-id="${id}"]`,
            )!;
            const box = row.getBoundingClientRect();
            return { id, offset: box.top - top, height: box.height };
          }),
        };
      });
    const before = await geometry();
    observed.push(before);
    expect(before.rows[0]!.offset).toBeLessThan(0);
    expect(before.rows[0]!.offset + before.rows[0]!.height).toBeGreaterThan(0);
    expect(before.rows[1]!.offset).toBeCloseTo(20, 0);
    await info.attach("clipped-before.png", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page
      .getByRole("button", { name: "Threads pane", exact: true })
      .click();
    await expect(list).toBeVisible();
    const narrow = await geometry();
    observed.push(narrow);
    expect(before.rows[0]!.height - narrow.rows[0]!.height).toBeGreaterThan(20);
    await expect
      .poll(async () =>
        Math.abs((await geometry()).rows[1]!.offset - before.rows[1]!.offset),
      )
      .toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 905, height: 900 });
    await expect(list).toBeVisible();
    await expect
      .poll(async () =>
        Math.abs((await geometry()).rows[1]!.offset - before.rows[1]!.offset),
      )
      .toBeLessThanOrEqual(1);
    observed.push(await geometry());
    expect(
      requests.filter(
        (r) => new URL(r.url).searchParams.get("mod") === "forumdisplay",
      ),
    ).toHaveLength(1);
  } finally {
    await info.attach("clipped-geometry.json", {
      body: JSON.stringify(observed),
      contentType: "application/json",
    });
    await info.attach("clipped-final.png", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    await info.attach("requests.json", {
      body: JSON.stringify(requests),
      contentType: "application/json",
    });
  }
});
