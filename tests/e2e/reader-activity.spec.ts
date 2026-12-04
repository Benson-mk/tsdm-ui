import { readFileSync } from "node:fs";
import {
  expect,
  test,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { openThreadMore } from "./navigation-ui";

const origin = "https://www.tsdm39.com";
const board = `${origin}/forum.php?mod=forumdisplay&fid=5`;
const thread = `${origin}/forum.php?mod=viewthread&tid=42&page=1`;
const read = `${thread}&tsdmapp=json`;
const newest = thread.replace("page=1", "page=2");
const readNewest = `${newest}&tsdmapp=json`;
const source = `${origin}/__reader-activity.js`;
const shortTitle = "Reader activity";
const longTitle =
  "討論區長標題：保留原來的閱讀位置，不要覆蓋討論串標題。 A long Thread title should wrap without covering controls.";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const heading = (page: Page) => page.locator(".conversation-heading");
const title = (page: Page) => heading(page).getByRole("heading", { level: 1 });
const status = (page: Page, name = "Reader activity") =>
  heading(page).getByRole("status", { name, exact: true });
const letPaint = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );

function documentFor(
  subject: string,
  { page = 1, total = 1, arrival = false } = {},
) {
  const ids = page === 1 ? [101, 102, 103] : [201, 202, 203];
  const posts = [...ids, ...(arrival ? [204] : [])]
    .map(
      (id) =>
        `<div id="post_${id}"><div class="authi"><a href="home.php?mod=space&uid=9">Listener</a></div><a id="postnum${id}" href="${page === 1 ? thread : newest}#pid${id}">${id - 100}#</a><div class="pcb"><p>${id === 204 ? "Explicitly revealed arrival." : `Post ${id}: a line of retained text. `.repeat(100)}</p></div></div>`,
    )
    .join("");
  return `<div id="um"><strong><a href="home.php?mod=space&uid=7">Reader Seven</a></strong></div><div id="pt"><a href="${board}">Music discussion</a></div><div id="postlist"><h1 id="thread_subject">${subject}</h1>${posts}</div><div class="pg">${page === 2 ? `<a class="prev" href="${thread}">Previous</a><a href="${thread}">1</a>` : ""}<strong>${page}</strong>${page < total ? `<a href="${newest}">2</a>` : ""}<label><input name="custompage" value="${page}" onkeydown="if(event.keyCode==13) {window.location='forum.php?mod=viewthread&tid=42&page='+this.value;; doane(event);}"><span title="共 ${total} 页"> / ${total} 页</span></label>${page < total ? `<a class="nxt" href="${newest}">Next</a>` : ""}</div>`;
}

type Exchange = {
  method: string;
  url: string;
  body: string | null;
  navigation: boolean;
};
type Response = { body: string; status?: number };
const runs = new WeakMap<
  Page,
  {
    expected: { exchange: Exchange; reply: Promise<Response> }[];
    ledger: (Exchange & { allowed: boolean })[];
  }
>();
function allow(
  page: Page,
  url: string,
  reply: Response | Promise<Response>,
  navigation = false,
) {
  runs.get(page)!.expected.push({
    exchange: { method: "GET", url, body: null, navigation },
    reply: Promise.resolve(reply),
  });
}
function hold(page: Page, response: Response, url = read) {
  let release!: (response: Response) => void;
  const gate = new Promise<Response>((resolve) => {
    release = resolve;
  });
  allow(page, url, gate);
  return () => release(response);
}

async function open(page: Page, subject = shortTitle, total = 1) {
  const fixture = { expected: [], ledger: [] } as NonNullable<
    ReturnType<typeof runs.get>
  >;
  runs.set(page, fixture);
  const built = readFileSync("dist/tsdm-ui.user.js", "utf8");
  allow(
    page,
    thread,
    {
      body: `<html><meta charset="utf-8"><body><script src="${source}"></script></body></html>`,
    },
    true,
  );
  allow(page, source, { body: built });
  allow(page, read, { body: documentFor(subject, { total }) });
  await page.context().route("**/*", async (route) => {
    const request = route.request();
    const actual = {
      method: request.method(),
      url: request.url(),
      body: request.postData(),
      navigation: request.isNavigationRequest(),
    };
    const next = fixture.expected[0];
    const allowed =
      next?.exchange.method === actual.method &&
      next.exchange.url === actual.url &&
      next.exchange.body === actual.body &&
      next.exchange.navigation === actual.navigation;
    fixture.ledger.push({ ...actual, allowed });
    if (!allowed) return route.abort();
    fixture.expected.shift();
    return route.fulfill({
      contentType:
        actual.url === source ? "text/javascript" : "text/html; charset=utf-8",
      ...(await next.reply),
    });
  });
  await page.goto(thread);
  await expect(title(page)).toHaveText(subject);
}

async function sample(page: Page, info: TestInfo, name: string) {
  await letPaint(page);
  const geometry = await heading(page).evaluate((node) => {
    const box = (element: Element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const pane =
      node.parentElement!.querySelector<HTMLElement>(".reading-pane")!;
    const rect = pane.getBoundingClientRect();
    const post = [...pane.querySelectorAll("article[id]")].find((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.bottom > rect.top && bounds.top < rect.bottom;
    })!;
    const activity = node.querySelector('[role="status"][aria-live="polite"]');
    const focused = (node.getRootNode() as ShadowRoot).activeElement;
    return {
      viewport: { width: innerWidth, height: innerHeight },
      heading: box(node),
      title: box(node.querySelector("h1")!),
      tools: box(node.querySelector(".reader-tool-group")!),
      post: { id: post.id, ...box(post) },
      scrollTop: pane.scrollTop,
      activity: activity && {
        ...box(activity),
        text: activity.textContent?.trim(),
        label: activity.getAttribute("aria-label"),
        atomic: activity.getAttribute("aria-atomic"),
      },
      focus:
        focused?.getAttribute("aria-label") ?? focused?.textContent?.trim(),
      pageWidth: document.documentElement.scrollWidth,
    };
  });
  await info.attach(`${name}-geometry.json`, {
    body: JSON.stringify(geometry),
    contentType: "application/json",
  });
  await info.attach(`${name}-ax.txt`, {
    body: await heading(page).ariaSnapshot(),
    contentType: "text/plain",
  });
  await info.attach(`${name}.png`, {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  return geometry;
}

async function namedActivity(locator: Locator, value: RegExp) {
  await expect.soft(locator).toHaveText(value, { timeout: 600 });
  await expect
    .soft(locator)
    .toHaveAttribute("aria-live", "polite", { timeout: 600 });
  await expect
    .soft(locator)
    .toHaveAttribute("aria-atomic", "true", { timeout: 600 });
}

async function inspect(
  page: Page,
  info: TestInfo,
  phase: string,
  detail: RegExp,
) {
  const trigger = button(page, "More thread options");
  await expect.soft(trigger).toBeVisible({ timeout: 600 });
  if (!(await trigger.isVisible())) return;
  await trigger.focus();
  await page.keyboard.press("Enter");
  const details = page.getByRole("region", {
    name: "Reader activity details",
    exact: true,
  });
  await expect(details).toBeVisible();
  await expect(details).toContainText(detail);
  await info.attach(`${phase}-details-ax.txt`, {
    body: await details.ariaSnapshot(),
    contentType: "text/plain",
  });
  await info.attach(`${phase}-details.png`, {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await expect(trigger).toBeFocused();
}

test.afterEach(async ({ page, browser }, info) => {
  const run = runs.get(page);
  if (!run) return;
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  await info.attach("exact-http-ledger.json", {
    body: JSON.stringify(
      {
        actual: run.ledger,
        unused: run.expected.map(({ exchange }) => exchange),
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
  expect(run.ledger.filter(({ allowed }) => !allowed)).toEqual([]);
  expect(run.expected).toHaveLength(0);
});

test("READER131.desktop: actual refresh and history return preserve exact heading and Post geometry", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const geometry = (value: Awaited<ReturnType<typeof sample>>) => ({
    heading: value.heading,
    title: value.title,
    post: value.post,
    scrollTop: value.scrollTop,
  });
  const quiet = geometry(await sample(page, info, "quiet"));
  const release = hold(page, { body: documentFor(shortTitle) });
  await button(page, "Refresh thread").click();
  try {
    await expect(
      page.getByText("Checking for new replies…", { exact: true }),
    ).toBeVisible();
    expect.soft(geometry(await sample(page, info, "checking"))).toEqual(quiet);
    await namedActivity(status(page), /Checking for new replies/);
    await inspect(page, info, "checking", /retained.*while/i);
  } finally {
    release();
  }
  await expect(
    page.getByText("Checking for new replies…", { exact: true }),
  ).toBeHidden();
  expect.soft(geometry(await sample(page, info, "complete"))).toEqual(quiet);
  await namedActivity(status(page), /Check complete/i);
  await inspect(page, info, "fresh", /fresh check.*requested/i);

  await page
    .getByRole("navigation", { name: "Main destinations", exact: true })
    .getByRole("button", { name: "Saved", exact: true })
    .click();
  await expect(button(page, "Load saved threads")).toBeVisible();
  await page.goBack();
  await expect(title(page)).toHaveText(shortTitle);
  expect.soft(geometry(await sample(page, info, "restored"))).toEqual(quiet);
  await namedActivity(status(page), /Restored/);
  await inspect(page, info, "restored", /not been rechecked/i);
  expect
    .soft(runs.get(page)!.ledger.map(({ url }) => url))
    .toEqual([thread, source, read, read]);

  allow(page, read, { body: documentFor(shortTitle) });
  await button(page, "Refresh thread").click();
  await expect
    .soft(status(page))
    .toHaveText(/Check complete/i, { timeout: 600 });
  await inspect(page, info, "fresh-after-restore", /fresh check.*requested/i);
  expect
    .soft(geometry(await sample(page, info, "complete-after-restore")))
    .toEqual(quiet);
});

for (const [width, language, refresh, activity, checking] of [
  [390, "en", "Refresh thread", "Reader activity", "Checking for new replies…"],
  [768, "zh-CN", "刷新主题", "阅读活动", "正在检查新回复…"],
  [959, "zh-TW", "重新整理主題", "閱讀活動", "正在檢查新回覆…"],
] as const) {
  test(`READER131.narrow-${width}: long mixed-script titles and controls do not intersect activity`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    if (width === 959) await page.emulateMedia({ forcedColors: "active" });
    await page.addInitScript(
      (language) =>
        localStorage.setItem(
          "tsdm.workspace.preferences",
          JSON.stringify({
            schema: 1,
            textSize: 150,
            theme: "dark",
            language,
          }),
        ),
      language,
    );
    await open(page, longTitle);
    const quiet = await sample(page, info, "quiet-long");
    const release = hold(page, { body: documentFor(longTitle) });
    await button(page, refresh).click();
    try {
      await expect(page.getByText(checking, { exact: true })).toBeVisible();
      const pending = await sample(page, info, "checking-long");
      expect.soft(pending.title).toEqual(quiet.title);
      expect.soft(pending.tools).toEqual(quiet.tools);
      expect.soft(pending.heading.height).toBeGreaterThan(quiet.heading.height);
      expect(pending.pageWidth).toBe(width);
      expect
        .soft(pending.activity?.y ?? -1)
        .toBeGreaterThanOrEqual(
          Math.max(
            pending.title.y + pending.title.height,
            pending.tools.y + pending.tools.height,
          ),
        );
      await namedActivity(status(page, activity), new RegExp(checking));
    } finally {
      release();
    }
    await expect(page.getByText(checking, { exact: true })).toBeHidden();
    const complete = await sample(page, info, "quiet-long-again");
    expect.soft(complete.heading).toEqual(quiet.heading);
    expect.soft(complete.title).toEqual(quiet.title);
    expect.soft(complete.tools).toEqual(quiet.tools);
    expect.soft(complete.post).toEqual(quiet.post);
  });
}

test("READER131.consequences: a refused check and staged arrivals stay visible without opening routine Details", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, shortTitle, 2);
  const check = async () => {
    const menu = await openThreadMore(page);
    await menu
      .getByRole("menuitem", { name: "Check for new posts", exact: true })
      .click();
  };
  allow(page, readNewest, {
    body: documentFor(shortTitle, { page: 2, total: 2 }),
  });
  await check();
  await expect(await openThreadMore(page)).toContainText(
    "Newest baseline established",
  );
  await page.keyboard.press("Escape");
  const newPage = documentFor(shortTitle, { page: 2, total: 2, arrival: true });
  allow(page, readNewest, { body: newPage });
  await check();
  const reveal = button(page, "New replies (1)");
  await expect(reveal).toBeVisible();
  await expect(page.locator("#pid204")).toHaveCount(0);
  await sample(page, info, "unrevealed");
  await inspect(page, info, "staged", /fresh check.*requested/i);
  await expect(page.locator("#pid204")).toHaveCount(0);
  expect(runs.get(page)!.ledger).toHaveLength(5);
  const release = hold(
    page,
    { status: 429, body: "Too many requests" },
    readNewest,
  );
  await check();
  try {
    await expect(
      page.getByText("Checking for new replies…", { exact: true }),
    ).toBeVisible();
    await namedActivity(status(page), /Checking for new replies/);
  } finally {
    release();
  }
  await expect(page.getByText(/Check failed · wait 2 min/)).toBeVisible();
  const retry = button(page, "Retry check");
  await expect(retry).toBeVisible();
  await expect(retry).toBeDisabled();
  await expect(
    page.locator(".public-check-actions details"),
  ).not.toHaveAttribute("open", "");
  await sample(page, info, "refusal");
  await info.attach("refusal-actions-ax.txt", {
    body: await retry.locator("../..").ariaSnapshot(),
    contentType: "text/plain",
  });
  await expect(reveal).toBeVisible();
  await expect(page.locator("#pid204")).toHaveCount(0);
  expect(runs.get(page)!.ledger).toHaveLength(6);
  allow(page, readNewest, { body: newPage });
  await reveal.click();
  await expect(page.locator("#pid204")).toBeInViewport();
  expect(runs.get(page)!.ledger).toHaveLength(7);
});

test("READER131.real-timer-default: a completed check and Details do not start polling", async ({
  page,
}, info) => {
  test.setTimeout(145_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  allow(page, read, { body: documentFor(shortTitle) });
  await button(page, "Refresh thread").click();
  await expect(status(page)).toHaveText("Check complete.");
  await inspect(page, info, "idle-start", /fresh check.*requested/i);
  const started = Date.now();
  await page.waitForTimeout(121_000);
  const elapsedMs = Date.now() - started;
  expect(elapsedMs).toBeGreaterThanOrEqual(120_000);
  expect(runs.get(page)!.ledger.map(({ url }) => url)).toEqual([
    thread,
    source,
    read,
    read,
  ]);
  await sample(page, info, "idle-end");
  await info.attach("idle-interval.json", {
    body: JSON.stringify({ elapsedMs }),
    contentType: "application/json",
  });
});
