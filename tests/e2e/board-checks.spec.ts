import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { selectSourceEditor } from "./editor-controls";
import { clickBoardTool } from "./navigation-ui";
const origin = "https://www.tsdm39.com";
const boardURL = `${origin}/forum.php?mod=forumdisplay&fid=5`;
const account = (id = "7") =>
  `<div id="um"><strong><a href="home.php?mod=space&uid=${id}">Reader ${id}</a></strong></div>`;
const board = (ids = [42, 43, 44], member = "7", page = 1, suffix = "") =>
  `${account(member)}<div id="ct"><h1>Music board</h1><table id="threadlisttableid">${ids.map((id) => `<tbody id="normalthread_${id}"><tr><th><a class="xst" href="forum.php?mod=viewthread&tid=${id}">Thread ${id}</a></th><td class="by"><cite>Reader Eight</cite><em>today</em></td><td class="num"><a>1</a><em>20</em></td></tr></tbody>`).join("")}</table></div><ul id="thread_types"><li><a href="${boardURL}&filter=typeid&typeid=3">Music category</a></li></ul><div class="pg"><strong>${page}</strong><a href="${boardURL}${suffix}&page=${page === 1 ? 2 : 1}">${page === 1 ? 2 : 1}</a></div>`;
const thread = `${account()}<div id="pt"><a href="${boardURL}">Music board</a></div><div id="postlist"><h1 id="thread_subject">Thread 42</h1><div id="post_101"><div class="authi"><a href="home.php?mod=space&uid=8">Reader Eight</a></div><a id="postnum101" href="forum.php?mod=viewthread&tid=42#pid101">1#</a><div class="pcb">${"<p>Retained reading paragraph with unchanged source.</p>".repeat(40)}</div></div></div><div class="pg"><strong>1</strong><label><input name="custompage" value="1" onkeydown="if(event.keyCode==13) {window.location='forum.php?mod=viewthread&tid=42&page='+this.value;; doane(event);}"><span title="共 1 页"> / 1 页</span></label></div>`;
const ledgers = new WeakMap<Page, { url: string; at: number }[]>();
async function open(
  page: Page,
  response: (url: URL) => string | Promise<string>,
  target = boardURL,
  title = "Music board",
) {
  const built = readFileSync("dist/tsdm-ui.user.js", "utf8");
  const requests: { url: string; at: number }[] = [];
  ledgers.set(page, requests);
  await page.context().route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.pathname === "/fixture.js")
      return route.fulfill({
        contentType: "text/javascript; charset=utf-8",
        body: built,
      });
    if (req.isNavigationRequest())
      return route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<html><body><script src="${origin}/fixture.js"></script></body></html>`,
      });
    requests.push({ url: url.href, at: Date.now() });
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: await response(url),
    });
  });
  await page.goto(target);
  await expect(
    page.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  return requests;
}
const rows = (page: Page) =>
  page.locator(".thread-row").evaluateAll((nodes) =>
    nodes.map((n) => ({
      id: n.getAttribute("data-thread-id"),
      top: n.getBoundingClientRect().top,
    })),
  );
const refresh = (page: Page) =>
  page
    .getByRole("button", { name: "Check for new threads", exact: true })
    .click();
test.afterEach(async ({ page }, info) => {
  if (!ledgers.has(page)) return;
  await info.attach("requests.json", {
    body: JSON.stringify(ledgers.get(page)),
    contentType: "application/json",
  });
  await info.attach("board-state.json", {
    body: JSON.stringify({ rows: await rows(page), url: page.url() }),
    contentType: "application/json",
  });
  await info.attach("board.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
});
test("UI90.stage-reveal: checks stage stable new identities without moving rows or retained reading; explicit reveal merges once", async ({
  page,
}, info) => {
  let ids = [42, 43, 44];
  const requests = await open(page, (url) =>
    url.searchParams.get("mod") === "viewthread" ? thread : board(ids),
  );
  await page.locator('[data-thread-id="42"] .subject').click();
  await expect(page.locator("#pid101")).toBeVisible();
  const original = await rows(page),
    url = page.url();
  const reader = await page.locator("#pid101").boundingBox();
  ids = [45, 44, 42, 43, 45];
  await refresh(page);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  expect((await rows(page)).map((row) => row.id)).toEqual(
    original.map((row) => row.id),
  );
  expect(await page.locator("#pid101").boundingBox()).toEqual(reader);
  expect(page.url()).toBe(url);
  await refresh(page);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  expect((await rows(page)).map((row) => row.id)).toEqual(
    original.map((row) => row.id),
  );
  await page
    .getByRole("button", { name: "Show 1 new thread", exact: true })
    .click();
  await expect(page.locator(".thread-row")).toHaveCount(4);
  expect((await rows(page)).map((row) => row.id)).toEqual([
    "45",
    "44",
    "42",
    "43",
  ]);
  await expect(page.locator('[data-thread-id="42"] .subject')).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(page.locator("#pid101")).toBeVisible();
  await refresh(page);
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?$/ }),
  ).toHaveCount(0);
  expect(
    requests.filter(
      (r) => new URL(r.url).searchParams.get("mod") === "forumdisplay",
    ),
  ).toHaveLength(4);
  await info.attach("before.json", {
    body: JSON.stringify({ original, reader, url }),
    contentType: "application/json",
  });
});

test("UI90.filtered-distant: source first-page baseline ignores old rows and explicit reveal preserves filter/order", async ({
  page,
}) => {
  let ids = [42, 43, 44];
  const suffix = "&filter=typeid&typeid=3&orderby=dateline";
  const requests = await open(
    page,
    (url) =>
      board(
        url.searchParams.get("page") === "2" ? [60, 61] : ids,
        "7",
        Number(url.searchParams.get("page") ?? 1),
        suffix,
      ),
    boardURL + suffix + "&page=2",
  );
  await refresh(page);
  await expect(page.locator(".board-check-status")).toHaveCount(0);
  expect((await rows(page)).map((r) => r.id)).toEqual(["60", "61"]);
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
  ids = [46, 42, 43];
  await refresh(page);
  await page
    .getByRole("button", {
      name: "Show 1 new thread",
      exact: true,
    })
    .click();
  expect((await rows(page)).map((r) => r.id)).toEqual(["46", "42", "43"]);
  for (const r of requests.slice(1)) {
    const u = new URL(r.url);
    expect(u.searchParams.get("page")).toBe("1");
    expect(u.searchParams.get("typeid")).toBe("3");
    expect(u.searchParams.get("orderby")).toBe("dateline");
  }
});

test("UI90.stale-context: a delayed original board check cannot stage into another filter", async ({
  page,
}) => {
  let delayed = false,
    release: () => void = () => {};
  const requests = await open(page, async (url) => {
    if (delayed && !url.searchParams.has("typeid")) {
      delayed = false;
      await new Promise<void>((resolve) => (release = resolve));
      return board([99, 42]);
    }
    return board(url.searchParams.has("typeid") ? [70, 71] : [42, 43]);
  });
  delayed = true;
  await refresh(page);
  await expect(
    page.getByText("Checking board…", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: /^Board filters ·/ }).click();
  await page
    .getByRole("button", { name: "Music category", exact: true })
    .click();
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.locator('[data-thread-id="70"]')).toBeVisible();
  release();
  await page.waitForTimeout(100);
  expect((await rows(page)).map((r) => r.id)).toEqual(["70", "71"]);
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
  expect(requests).toHaveLength(3);
});

test("UI90.real-timer: shared opt-in checks a visible board with no reader and pauses a modal for a full interval", async ({
  page,
}) => {
  test.setTimeout(300000);
  const { openSettings, closeSettingsToWorkspace } =
    await import("./navigation-ui");
  let ids = [42, 43];
  const requests = await open(page, () => board(ids));
  await openSettings(page);
  const checkbox = page.getByRole("checkbox", {
    name: "Check every 2 minutes while active",
  });
  await expect(checkbox).not.toBeChecked();
  await expect(checkbox).toBeEnabled();
  await checkbox.check();
  await closeSettingsToWorkspace(page);
  ids = [45, 42, 43];
  const started = Date.now();
  await expect
    .poll(() => requests.length, { timeout: 125000, intervals: [1000] })
    .toBe(2);
  expect(requests[1]!.at - started).toBeGreaterThanOrEqual(119000);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  await openSettings(page);
  await page.waitForTimeout(121000);
  expect(requests).toHaveLength(2);
  await checkbox.uncheck();
  await closeSettingsToWorkspace(page);
});

test("UI90.account: an account-changing check removes old staged identities and retained reader", async ({
  page,
}) => {
  let member = "7",
    ids = [42, 43];
  await open(page, (url) =>
    url.searchParams.get("mod") === "viewthread" ? thread : board(ids, member),
  );
  await page.locator('[data-thread-id="42"] .subject').click();
  ids = [45, 42];
  await refresh(page);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  member = "8";
  await refresh(page);
  await expect(page.locator("#pid101")).toHaveCount(0);
  await expect(page.locator('[data-thread-id="45"]')).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
});

test("UI90.edit-removal: edits, known row reorder and removed staged identities do not invent or retain arrivals", async ({
  page,
}) => {
  let ids = [42, 43, 44];
  await open(page, () => board(ids));
  ids = [44, 43, 42];
  await refresh(page);
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
  ids = [45, 42, 43];
  await refresh(page);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  ids = [44, 42, 43];
  await refresh(page);
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
  expect((await rows(page)).map((r) => r.id)).toEqual(["42", "43", "44"]);
});

test("UI90.incomplete: incomplete rows fail visibly without moving retained list or offering success", async ({
  page,
}) => {
  let broken = false;
  await open(page, () =>
    broken
      ? account() +
        `<div id="ct"><h1>Music board</h1></div><table id="threadlisttableid"><tbody id="normalthread_99"><tr><th>Uninterpretable row</th></tr></tbody></table>`
      : board(),
  );
  const before = await rows(page);
  broken = true;
  await refresh(page);
  await expect(
    page.getByText("Board check failed.", { exact: true }),
  ).toBeVisible();
  expect((await rows(page)).map((row) => row.id)).toEqual(
    before.map((row) => row.id),
  );
  await page.locator(".board-check-details summary").click();
  await expect(
    page.getByText(/unrecognized or incomplete thread rows/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Check for new threads", exact: true }),
  ).toBeDisabled();
});

test("UI90.unsupported: no same-context source first-page target leaves checks unavailable without guessed HTTP", async ({
  page,
}) => {
  const { openSettings } = await import("./navigation-ui");
  const requests = await open(
    page,
    () => board([60, 61], "7", 2, "&filter=typeid&typeid=99"),
    boardURL + "&filter=typeid&typeid=3&page=2",
  );
  await expect(
    page.getByRole("button", { name: "Check for new threads", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByText(
      "Board checks unavailable: no supported first-page target.",
      { exact: true },
    ),
  ).toBeVisible();
  await openSettings(page);
  await expect(
    page.getByRole("checkbox", { name: "Check every 2 minutes while active" }),
  ).toBeDisabled();
  expect(requests).toHaveLength(1);
});

test("UI90.ownership: a pending board check excludes reader checks and preparation cancels its stale completion", async ({
  page,
}) => {
  const { openThreadMore } = await import("./navigation-ui");
  let delayed = false,
    release: () => void = () => {};
  const requests = await open(page, async (url) => {
    if (url.searchParams.get("mod") === "viewthread") return thread;
    if (url.searchParams.get("mod") === "post")
      return `${account()}<div id="pt"><a href="${boardURL}">Music board</a></div><form id="postform" method="post" action="forum.php?mod=post&action=reply&fid=5&tid=42&replysubmit=yes"><input type="hidden" name="formhash" value="SYNTHETIC_PUBLIC_FORM_TOKEN"><input type="hidden" name="posttime" value="1792550000"><input type="hidden" name="wysiwyg" value="0"><input name="subject" value=""><textarea name="message"></textarea><button type="submit" name="replysubmit" value="yes">Reply</button></form>`;
    if (delayed) {
      delayed = false;
      await new Promise<void>((resolve) => (release = resolve));
      return board([99, 42, 43]);
    }
    return board();
  });
  await page.locator('[data-thread-id="42"] .subject').click();
  delayed = true;
  await refresh(page);
  const menu = await openThreadMore(page);
  await menu
    .getByRole("menuitem", { name: "Check for new posts", exact: true })
    .click();
  expect(
    requests.filter(
      (r) => new URL(r.url).searchParams.get("mod") === "viewthread",
    ),
  ).toHaveLength(1);
  await page
    .getByRole("button", { name: "Reply to thread", exact: true })
    .click();
  await expect(await selectSourceEditor(page)).toBeVisible();
  release();
  await page.waitForTimeout(100);
  await expect(page.getByText("Checking board…", { exact: true })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
});

test("UI90.real-timer-ownership: retained reader and board each check once serially; hidden board resumes after a fresh interval", async ({
  page,
}, info) => {
  test.setTimeout(420000);
  const { setAutomaticChecks } = await import("./navigation-ui");
  let active = 0,
    maximum = 0,
    ids = [42, 43];
  const requests = await open(page, async (url) => {
    active++;
    maximum = Math.max(maximum, active);
    await new Promise((r) => setTimeout(r, 250));
    active--;
    return url.searchParams.get("mod") === "viewthread" ? thread : board(ids);
  });
  await page.locator('[data-thread-id="42"] .subject').click();
  await expect(page.locator("#pid101")).toBeVisible();
  const initial = await rows(page);
  await setAutomaticChecks(page, true);
  ids = [45, 42, 43];
  const started = Date.now();
  await expect
    .poll(() => requests.length, { timeout: 126000, intervals: [1000] })
    .toBe(4);
  expect(maximum).toBe(1);
  expect(requests[2]!.at - started).toBeGreaterThanOrEqual(119000);
  expect(requests[3]!.at - requests[2]!.at).toBeGreaterThanOrEqual(250);
  expect((await rows(page)).map((row) => row.id)).toEqual(
    initial.map((row) => row.id),
  );
  await page.getByRole("button", { name: "Threads pane", exact: true }).click();
  await expect(page.locator(".results-pane")).toBeHidden();
  await page.waitForTimeout(121000);
  const boardReads = () =>
    requests.filter(
      (r) => new URL(r.url).searchParams.get("mod") === "forumdisplay",
    );
  expect(boardReads()).toHaveLength(2);
  await page.getByRole("button", { name: "Threads pane", exact: true }).click();
  const resumed = Date.now();
  await expect(page.locator(".results-pane")).toBeVisible();
  await page.waitForTimeout(118000);
  expect(boardReads()).toHaveLength(2);
  await expect
    .poll(() => boardReads().length, { timeout: 7000, intervals: [500] })
    .toBe(3);
  expect(boardReads()[2]!.at - resumed).toBeGreaterThanOrEqual(119000);
  expect(maximum).toBe(1);
  await setAutomaticChecks(page, false);
  await info.attach("ownership.json", {
    body: JSON.stringify({ maximum, started, resumed }),
    contentType: "application/json",
  });
});

test("UI90.real-timer-backoff: failed board checks preserve rows and require deliberate retry after 2 then 4 minutes", async ({
  page,
}) => {
  test.setTimeout(140000);
  let broken = false;
  const requests = await open(page, () =>
    broken
      ? account() +
        `<div id="ct"><h1>Music board</h1></div><table id="threadlisttableid"><tbody id="normalthread_99"><tr><th>Unsupported row</th></tr></tbody></table>`
      : board(),
  );
  const before = await rows(page);
  broken = true;
  await refresh(page);
  await page.locator(".board-check-details summary").click();
  await expect(
    page.getByText("Retry available in 2 minutes.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Retry check", exact: true }),
  ).toBeDisabled();
  await page.waitForTimeout(121000);
  expect(requests).toHaveLength(2);
  await page.getByRole("button", { name: "Retry check", exact: true }).click();
  await expect(
    page.getByText("Board check failed.", { exact: true }),
  ).toBeVisible();
  await page.locator(".board-check-details summary").click();
  await expect(
    page.getByText("Retry available in 4 minutes.", { exact: true }),
  ).toBeVisible();
  await page.locator(".board-check-details summary").click();
  expect((await rows(page)).map((row) => row.id)).toEqual(
    before.map((row) => row.id),
  );
});

for (const [width, language, size] of [
  [390, "en", 150],
  [390, "zh-CN", 150],
  [1280, "en", 100],
] as const)
  test(`UI90.presentation-${width}-${language}-${size}: quiet top has no reservation and arrivals remain discoverable`, async ({
    page,
  }, info) => {
    const { openSettings, closeSettingsToWorkspace } =
      await import("./navigation-ui");
    await page.setViewportSize({ width, height: 800 });
    let ids = [42, 43];
    await open(page, () => board(ids));
    await openSettings(page);
    await page.getByLabel("Text size").fill(String(size));
    await page
      .getByLabel("Interface language", { exact: true })
      .selectOption(language);
    await closeSettingsToWorkspace(page);
    await expect(page.locator(".board-check-status")).toHaveCount(0);
    const statusHeight = await page
      .locator(".filter-trigger")
      .evaluate(
        (node) =>
          node.getBoundingClientRect().top -
          node
            .closest(".results-pane")!
            .querySelector(".board-about")!
            .getBoundingClientRect().bottom,
      );
    expect(statusHeight).toBeLessThan(40);
    const pane = page.locator(".results-pane");
    const setupScroll = await pane.evaluate((node) => node.scrollTop);
    // Start at the actual top after Settings focus restoration.
    await pane.evaluate((node) => {
      node.scrollTop = 0;
    });
    const check = page.getByRole("button", {
      name: language === "en" ? "Check for new threads" : "检查新主题",
      exact: true,
    });
    // Establish a visible control before measuring; locator.click would otherwise
    // scroll a header hidden by Settings focus restoration during the measurement.
    await check.scrollIntoViewIfNeeded();
    const target = (await check.boundingBox())!;
    const bounds = (await pane.boundingBox())!;
    expect(target.y).toBeGreaterThanOrEqual(bounds.y);
    expect(target.y + target.height).toBeLessThanOrEqual(
      bounds.y + bounds.height,
    );
    const beforeScroll = await pane.evaluate((node) => node.scrollTop);
    const before = await rows(page);
    ids = [45, 42, 43];
    await page.mouse.click(
      target.x + target.width / 2,
      target.y + target.height / 2,
    );
    await expect(
      page.getByRole("button", {
        name: language === "en" ? "Show 1 new thread" : "显示 1 个新主题",
        exact: true,
      }),
    ).toBeVisible();
    const after = await rows(page);
    const afterScroll = await pane.evaluate((node) => node.scrollTop);
    await info.attach("visible-refresh-geometry.json", {
      body: JSON.stringify({
        setupScroll,
        beforeScroll,
        afterScroll,
        before,
        after,
        target,
        bounds,
      }),
      contentType: "application/json",
    });
    expect(after.map((row) => row.id)).toEqual(before.map((row) => row.id));
    expect(afterScroll).toBe(0);
    expect(beforeScroll).toBe(0);
  });

test("UI90.writing-recovery: reveal retains source node, selection and reading; acknowledged reload retains revealed rows and writing", async ({
  page,
}) => {
  let ids = [42, 43];
  const requests = await open(page, (url) =>
    url.searchParams.get("mod") === "viewthread"
      ? thread
      : url.searchParams.get("mod") === "post"
        ? `${account()}<div id="pt"><a href="${boardURL}">Music board</a></div><form id="postform" method="post" action="forum.php?mod=post&action=reply&fid=5&tid=42&replysubmit=yes"><input type="hidden" name="formhash" value="SYNTHETIC_PUBLIC_FORM_TOKEN"><input name="subject" value=""><textarea name="message"></textarea><button name="replysubmit" value="yes">Reply</button></form>`
        : board(ids),
  );
  await page.locator('[data-thread-id="42"] .subject').click();
  await page
    .getByRole("button", { name: "Reply to thread", exact: true })
    .click();
  const source = await selectSourceEditor(page);
  await source.fill("Unsent exact source with [b]meaning[/b].");
  await source.evaluate((node: HTMLTextAreaElement) =>
    node.setSelectionRange(7, 19),
  );
  const handle = await source.elementHandle();
  const target = await page.locator(".writing-destination").textContent();
  ids = [45, 42, 43];
  await refresh(page);
  await page
    .getByRole("button", { name: "Show 1 new thread", exact: true })
    .click();
  expect(await source.evaluate((node, prior) => node === prior, handle)).toBe(
    true,
  );
  expect(
    await source.evaluate((node: HTMLTextAreaElement) => [
      node.selectionStart,
      node.selectionEnd,
    ]),
  ).toEqual([7, 19]);
  await expect(source).toHaveValue("Unsent exact source with [b]meaning[/b].");
  expect(await page.locator(".writing-destination").textContent()).toBe(target);
  await expect(page.locator("#pid101")).toBeAttached();
  await source.dispatchEvent("compositionstart", { data: "測" });
  const before = requests.length;
  await refresh(page);
  expect(requests).toHaveLength(before);
  await source.dispatchEvent("compositionend", { data: "測" });
  await page.reload();
  await expect(page.locator('[data-thread-id="45"]')).toBeVisible();
  await selectSourceEditor(page);
  await expect(source).toHaveValue("Unsent exact source with [b]meaning[/b].");
  expect(requests).toHaveLength(before);
});

test("UI90.unknown-account: an unconfirmed account cannot retain a staged reveal from the prior member", async ({
  page,
}) => {
  let mode = 0;
  await open(page, () =>
    mode === 2
      ? board([99, 42]).replace(account(), "")
      : board(mode === 1 ? [45, 42] : [42, 43]),
  );
  mode = 1;
  await refresh(page);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  mode = 2;
  await refresh(page);
  await expect(
    page.getByText("Board check failed.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
  expect((await rows(page)).map((row) => row.id)).toEqual(["42", "43"]);
});

test("UI90.other-account-observation: an unconfirmed reader response invalidates the board's staged member snapshot", async ({
  page,
}) => {
  const { clickThreadTool } = await import("./navigation-ui");
  let unknown = false,
    ids = [42, 43];
  await open(page, (url) =>
    url.searchParams.get("mod") === "viewthread"
      ? unknown
        ? thread.replace(account(), "")
        : thread
      : board(ids),
  );
  await page.locator('[data-thread-id="42"] .subject').click();
  ids = [45, 42, 43];
  await refresh(page);
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeVisible();
  unknown = true;
  await clickThreadTool(page, "Refresh thread");
  await expect(
    page.getByText("Board check failed.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Show \d+ new threads?/ }),
  ).toHaveCount(0);
  expect((await rows(page)).map((row) => row.id)).toEqual(["42", "43"]);
});

for (const restored of [false, true])
  for (const observation of [
    "unknown",
    "guest",
    "member",
    "same-member",
  ] as const)
    test(`REVIEW.account-footer-board-${restored}-${observation}: fresh identity outranks retained public content and a later confirmed read restores the member`, async ({
      page,
    }, info) => {
      let next: "initial" | typeof observation = "initial";
      const requests = await open(page, () =>
        next === "initial" || next === "same-member"
          ? board([42, 43])
          : next === "member"
            ? board([42, 43], "8")
            : board([42, 43]).replace(
                account(),
                next === "guest" ? '<form id="lsform"></form>' : "",
              ),
      );
      const label = page.locator(".navigation-account");
      await expect(label).toHaveText("Signed in as Reader 7");
      if (restored) {
        await page.reload();
        await expect(label).toHaveText("Snapshot from Reader 7");
        expect(requests).toHaveLength(1);
        await expect(
          page.getByText(
            "Restored snapshot — account and content have not been rechecked.",
            { exact: true },
          ),
        ).toBeVisible();
      }
      next = observation;
      await refresh(page);
      await expect.poll(() => requests.length).toBe(2);
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const observed = await label.textContent();
      await expect
        .soft(label)
        .toHaveText(
          observation === "unknown"
            ? "Account not yet confirmed"
            : observation === "guest"
              ? "Browsing as a guest"
              : observation === "same-member"
                ? "Signed in as Reader 7"
                : "Signed in as Reader 8",
        );
      if (
        restored &&
        (observation === "unknown" || observation === "same-member")
      ) {
        await expect
          .soft(
            page.getByText(
              "Restored snapshot — retained content has not been rechecked.",
              { exact: true },
            ),
          )
          .toBeVisible();
        await expect
          .soft(
            page.getByText(
              "Restored snapshot — account and content have not been rechecked.",
              { exact: true },
            ),
          )
          .toHaveCount(0);
      }
      if (observation === "unknown" || observation === "same-member")
        expect((await rows(page)).map((row) => row.id)).toEqual(["42", "43"]);
      next = "initial";
      const reload = page.getByRole("button", { name: "Reload", exact: true });
      if (await reload.isVisible()) await reload.click();
      else await clickBoardTool(page, "Refresh");
      await expect(label).toHaveText("Signed in as Reader 7");
      expect(requests).toHaveLength(3);
      await info.attach("footer-observation.json", {
        body: JSON.stringify({
          restored,
          observation,
          observed,
          confirmed: await label.textContent(),
          requests,
        }),
        contentType: "application/json",
      });
    });

for (const [locale, warning, member] of [
  [
    "en",
    "Restored snapshot — retained content has not been rechecked.",
    "Signed in as Reader 7",
  ],
  ["zh-CN", "已恢复快照 — 尚未重新检查保留的内容。", "当前登录：Reader 7"],
  ["zh-TW", "已復原快照 — 尚未重新檢查保留的內容。", "目前登入：Reader 7"],
] as const)
  test(`REVIEW.account-warning-${locale}: a confirmed scoped check keeps truthful localized retained-content provenance`, async ({
    page,
  }, info) => {
    const { openSettings, closeSettingsToWorkspace } =
      await import("./navigation-ui");
    const requests = await open(page, () => board([42, 43]));
    await page.reload();
    await expect(page.locator(".navigation-account")).toHaveText(
      "Snapshot from Reader 7",
    );
    await expect(
      page.getByText(
        "Restored snapshot — account and content have not been rechecked.",
        { exact: true },
      ),
    ).toBeVisible();
    expect(requests).toHaveLength(1);
    await refresh(page);
    await expect(page.locator(".navigation-account")).toHaveText(
      "Signed in as Reader 7",
    );
    await openSettings(page);
    await page.locator("#interface-language").selectOption(locale);
    await closeSettingsToWorkspace(page);
    await expect(page.locator(".navigation-account")).toHaveText(member);
    await info.attach("account-and-content.json", {
      body: JSON.stringify({
        locale,
        footer: await page.locator(".navigation-account").textContent(),
        status: await page.locator(".workspace-status").textContent(),
        requests,
      }),
      contentType: "application/json",
    });
    await expect(page.getByText(warning, { exact: true })).toBeVisible();
    expect(requests).toHaveLength(2);
  });

test("UX99.board-quiet-cycle: no passive band; asynchronous statuses preserve the mid-scroll row and explicit reveal", async ({
  page,
}, info) => {
  let ids = Array.from({ length: 30 }, (_, i) => 42 + i);
  let release: (() => void) | undefined;
  let delayed = false;
  const requests = await open(page, async () => {
    if (delayed)
      await new Promise<void>((resolve) => {
        release = resolve;
      });
    return board(ids);
  });
  const pane = page.locator(".results-pane");
  await expect(page.locator(".board-check-status")).toHaveCount(0);
  const gap = await page
    .locator(".filter-trigger")
    .evaluate(
      (node) =>
        node.getBoundingClientRect().top -
        node
          .closest(".results-pane")!
          .querySelector(".board-about")!
          .getBoundingClientRect().bottom,
    );
  expect(gap).toBeLessThan(40);
  const check = page.getByRole("button", {
    name: "Check for new threads",
    exact: true,
  });
  delayed = true;
  await check.click();
  await expect(
    page.getByText("Checking board…", { exact: true }),
  ).toBeVisible();
  expect(await pane.evaluate((node) => node.scrollTop)).toBe(0);
  await pane.evaluate((node) => {
    node.scrollTop = 700;
  });
  const before = await rows(page);
  ids = [99, ...ids];
  release!();
  await expect(
    page.getByRole("button", { name: "Show 1 new thread", exact: true }),
  ).toBeAttached();
  expect((await rows(page)).map((row) => row.id)).toEqual(
    before.map((row) => row.id),
  );
  expect(
    Math.max(
      ...(await rows(page)).map((row, i) => Math.abs(row.top - before[i]!.top)),
    ),
  ).toBeLessThanOrEqual(1);
  await expect(page.locator('[data-thread-id="99"]')).toHaveCount(0);
  await pane.evaluate((node) => {
    node.scrollTop = 0;
  });
  await page
    .getByRole("button", { name: "Show 1 new thread", exact: true })
    .click();
  await expect(page.locator('[data-thread-id="99"]')).toBeVisible();
  await expect(page.locator(".board-check-status")).toHaveCount(0);
  expect(requests).toHaveLength(2);
  delayed = true;
  await check.click();
  await expect(
    page.getByText("Checking board…", { exact: true }),
  ).toBeVisible();
  await pane.evaluate((node) => {
    node.scrollTop = 700;
  });
  const during = await rows(page);
  release!();
  await expect(page.locator(".board-check-status")).toHaveCount(0);
  expect(
    Math.max(
      ...(await rows(page)).map((row, i) => Math.abs(row.top - during[i]!.top)),
    ),
  ).toBeLessThanOrEqual(1);
  expect(requests).toHaveLength(3);
  await info.attach("quiet-cycle.json", {
    body: JSON.stringify({ gap, before, during, requests }),
    contentType: "application/json",
  });
});

test("UX99.board-failure: failure exposes named Retry and native keyboard Details without losing a mid-scroll row", async ({
  page,
}) => {
  let broken = false;
  let release: (() => void) | undefined;
  const requests = await open(page, async () => {
    if (broken) {
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return (
        account() +
        '<div id="ct"><h1>Music board</h1></div><table id="threadlisttableid"><tbody id="normalthread_99"><tr><th>Unsupported row</th></tr></tbody></table>'
      );
    }
    return board(Array.from({ length: 30 }, (_, i) => 42 + i));
  });
  broken = true;
  await refresh(page);
  const pane = page.locator(".results-pane");
  await pane.evaluate((node) => {
    node.scrollTop = 700;
  });
  const before = await rows(page);
  release!();
  await expect(
    page.getByText("Board check failed.", { exact: true }),
  ).toBeAttached();
  expect(
    Math.max(
      ...(await rows(page)).map((row, i) => Math.abs(row.top - before[i]!.top)),
    ),
  ).toBeLessThanOrEqual(1);
  const retry = page.getByRole("button", { name: "Retry check", exact: true });
  await expect(retry).toBeDisabled();
  await pane.evaluate((node) => {
    node.scrollTop = 0;
  });
  await page.evaluate(() => {
    document.body.onkeydown = (event) =>
      event.keyCode === 27 ? false : undefined;
  });
  const details = page.locator(".board-check-details summary");
  await details.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText(/unrecognized or incomplete thread rows/),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".board-check-details")).not.toHaveAttribute(
    "open",
    "",
  );
  await expect(details).toBeFocused();
  expect(requests).toHaveLength(2);
});

for (const timed of [false, true])
  test(`UX99.${timed ? "real-timer" : "clock"}-recovery: board and reader failure retry waits remain deliberate and return quietly at mid-scroll`, async ({
    page,
  }, info) => {
    test.setTimeout(140000);
    if (!timed) await page.clock.install();
    let paragraph = 0;
    const recoveryThread = thread.replaceAll(
      "Retained reading paragraph with unchanged source.",
      () => `Retained recovery paragraph ${paragraph++} with unchanged source.`,
    );
    const { openThreadMore } = await import("./navigation-ui");
    let failed = false;
    const requests = await open(page, (url) =>
      failed
        ? account() + '<div id="ct"><h1>Unrecognized response</h1></div>'
        : url.searchParams.get("mod") === "viewthread"
          ? recoveryThread
          : board(Array.from({ length: 30 }, (_, i) => 42 + i)),
    );
    await page.locator('[data-thread-id="42"] .subject').click();
    await expect(page.locator("#pid101")).toBeVisible();
    failed = true;
    await (
      await openThreadMore(page)
    )
      .getByRole("menuitem", { name: "Check for new posts", exact: true })
      .click();
    await expect(page.getByText(/Check failed · wait 2 min/)).toBeVisible();
    await refresh(page);
    await expect(
      page.getByText("Board check failed.", { exact: true }),
    ).toBeVisible();
    const boardRetry = page
      .locator(".results-pane")
      .getByRole("button", { name: "Retry check", exact: true });
    const readerRetry = page
      .locator(".reading-pane")
      .getByRole("button", { name: "Retry check", exact: true });
    await expect(boardRetry).toBeDisabled();
    await expect(readerRetry).toBeDisabled();
    await page.locator(".results-pane").evaluate((node) => {
      node.scrollTop = 700;
    });
    await page.locator(".reading-pane").evaluate((node) => {
      node.scrollTop = 500;
    });
    const { readableLines, expectPreservedReadingLine } =
      await import("./readable-lines");
    const beforeRows = await rows(page),
      beforeText = await readableLines(page);
    const started = Date.now();
    if (timed) await page.waitForTimeout(121000);
    else await page.clock.runFor(121000);
    expect(requests).toHaveLength(4);
    failed = false;
    await expect(boardRetry).toBeEnabled();
    await expect(readerRetry).toBeEnabled();
    const stages: Record<string, unknown> = {
      before: beforeText,
      ready: await readableLines(page),
    };
    await boardRetry.evaluate((node) =>
      (node as HTMLElement).focus({ preventScroll: true }),
    );
    await page.keyboard.press("Enter");
    await expect(page.locator(".board-check-status")).toHaveCount(0);
    expect(
      Math.max(
        ...(await rows(page)).map((row, i) =>
          Math.abs(row.top - beforeRows[i]!.top),
        ),
      ),
    ).toBeLessThanOrEqual(1);
    stages.boardRecovered = await readableLines(page);
    await readerRetry.evaluate((node) =>
      (node as HTMLElement).focus({ preventScroll: true }),
    );
    stages.readerFocused = await readableLines(page);
    await page.keyboard.press("Enter");
    stages.readerActivated = await readableLines(page);
    await expect(page.locator(".public-history-controls")).toHaveCount(0);
    stages.after = await readableLines(page);
    await info.attach("retry-stages.json", {
      body: JSON.stringify(stages),
      contentType: "application/json",
    });
    expectPreservedReadingLine(beforeText, await readableLines(page));
    expect(requests).toHaveLength(6);
    await info.attach("retry-recovery.json", {
      body: JSON.stringify({
        started,
        finished: Date.now(),
        beforeRows,
        beforeText,
        requests,
      }),
      contentType: "application/json",
    });
  });

const filteredBoard = "&filter=typeid&typeid=3&orderby=dateline";
const longBoardIds = Array.from({ length: 40 }, (_, i) => 60 + i);
const boardTitle = "Soundtrack listening club";
const sampleBoard = (ids: number[], pageNumber = 2, children = 0) =>
  board(ids, "7", pageNumber, filteredBoard)
    .replace(
      "<h1>Music board</h1>",
      `<h1><a href="${boardURL}">${boardTitle}</a> <span class="xs1 xw0">40 threads · 123 posts</span></h1>`,
    )
    .replace(
      '<table id="threadlisttableid">',
      `<div id="subforum_5"><table><tr>${Array.from({ length: children }, (_, i) => `<td><h2><a href="forum.php?mod=forumdisplay&fid=${100 + i}">Subordinate Board ${i + 1}</a></h2></td>`).join("")}</tr></table></div><table id="threadlisttableid">`,
    );
const boardRequests = (requests: { url: string }[]) =>
  requests
    .map(({ url }) => new URL(url).searchParams)
    .filter((params) => params.get("mod") === "forumdisplay")
    .map((params) =>
      ["fid", "page", "filter", "typeid", "orderby"].map((key) =>
        params.get(key),
      ),
    );
const filteredRead = (pageNumber: string) => [
  "5",
  pageNumber,
  "typeid",
  "3",
  "dateline",
];

async function visibleBoardRow(page: Page, id?: string | null) {
  const top = (await page.locator(".board-header").boundingBox())!;
  const bottom = top.y + top.height;
  const row = (await rows(page)).find((row) =>
    id ? row.id === id : row.top >= bottom,
  )!;
  return { id: row.id, offset: row.top - bottom };
}

test("#140 sticky Board title opens a bounded keyboard-scrollable About at 783 × 872", async ({
  page,
  browser,
}, info) => {
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  await page.setViewportSize({ width: 783, height: 872 });
  await open(
    page,
    () => sampleBoard(longBoardIds, 2, 24),
    boardURL + filteredBoard + "&page=2",
    boardTitle,
  );
  const pane = page.locator("#thread-list-pane");
  const header = pane.locator(".board-header");
  const title = header.getByRole("button", {
    name: /Soundtrack listening club/,
  });
  await expect(title).toHaveAttribute("aria-expanded", "false", {
    timeout: 1500,
  });
  await pane.evaluate((node) => (node.scrollTop = 500));
  const shape = await header.evaluate((node) => {
    const css = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return {
      radii: [
        css.borderTopLeftRadius,
        css.borderTopRightRadius,
        css.borderBottomRightRadius,
        css.borderBottomLeftRadius,
      ],
      color: css.backgroundColor,
      category: getComputedStyle(node.querySelector(".board-symbol")!)
        .backgroundColor,
      sticky: css.position,
      top: rect.top,
      paneTop:
        node.parentElement!.getBoundingClientRect().top +
        node.parentElement!.clientTop,
    };
  });
  expect(shape.radii).toEqual(["0px", "0px", "12px", "12px"]);
  expect(shape.color).toBe(shape.category);
  expect(shape.sticky).toBe("sticky");
  expect(Math.abs(shape.top - shape.paneTop)).toBeLessThanOrEqual(1);
  await expect(
    header.getByRole("img", { name: "Page 2", exact: true }),
  ).toBeVisible();
  const check = header.getByRole("button", {
    name: "Check for new threads",
    exact: true,
  });
  await expect(check).toHaveAttribute("title", "Check for new threads");
  await title.focus();
  await title.press("Enter");
  await expect(title).toHaveAttribute("aria-expanded", "true");
  await expect(
    header.getByText("40 threads · 123 posts", { exact: true }),
  ).toBeVisible();
  const about = header.locator(".board-about-content");
  const aboutGeometry = () =>
    about.evaluate((node) => ({
      height: node.getBoundingClientRect().height,
      max: Math.min(
        innerHeight * 0.28,
        16 * parseFloat(getComputedStyle(document.documentElement).fontSize),
      ),
      scrollTop: node.scrollTop,
      scrollHeight: node.scrollHeight,
      overflow: getComputedStyle(node).overflowY,
    }));
  const expanded = await aboutGeometry();
  expect(expanded.height).toBeLessThanOrEqual(expanded.max + 1);
  expect(expanded.scrollHeight).toBeGreaterThan(expanded.height);
  expect(expanded.overflow).toMatch(/auto|scroll/);
  await info.attach("about-expanded.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  const last = about.getByRole("link", {
    name: "Subordinate Board 24",
    exact: true,
  });
  for (
    let i = 0;
    i < 32 &&
    !(await last.evaluate(
      (node) =>
        node.getRootNode() instanceof ShadowRoot &&
        (node.getRootNode() as ShadowRoot).activeElement === node,
    ));
    i++
  ) {
    await page.keyboard.press("Tab");
  }
  await expect(last).toBeFocused();
  const scrolled = await aboutGeometry();
  expect(scrolled.scrollTop).toBeGreaterThan(0);
  const outline = await last.evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    const clip = node.closest(".board-about-content")!.getBoundingClientRect();
    const style = getComputedStyle(node);
    const reach =
      parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    return {
      top: bounds.top - clip.top,
      bottom: clip.bottom - bounds.bottom,
      left: bounds.left - clip.left,
      right: clip.right - bounds.right,
      reach,
      style: style.outlineStyle,
    };
  });
  expect(outline.style).not.toBe("none");
  for (const margin of [
    outline.top,
    outline.bottom,
    outline.left,
    outline.right,
  ])
    expect(margin).toBeGreaterThanOrEqual(outline.reach - 1);
  await info.attach("about-keyboard-scroll.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  const viewport = page.viewportSize();
  const tallViewport = { width: 783, height: 1024 };
  await page.setViewportSize(tallViewport);
  const tall = await aboutGeometry();
  expect(tall.height).toBeCloseTo(tall.max, 0);
  expect(tall.max).toBeLessThan(tallViewport.height * 0.28);
  await info.attach("about-geometry.json", {
    body: JSON.stringify({
      viewport,
      tallViewport,
      tall,
      shape,
      expanded,
      scrolled,
      outline,
    }),
    contentType: "application/json",
  });
});

test("#140 current-page refresh preserves newly focused controls and falls back when a Thread disappears", async ({
  page,
  browser,
}, info) => {
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  await page.setViewportSize({ width: 783, height: 872 });
  let response = sampleBoard(longBoardIds);
  let gate: Promise<void> | undefined;
  let release!: () => void;
  const delayNext = () =>
    (gate = new Promise<void>((resolve) => (release = resolve)));
  const requests = await open(
    page,
    async () => {
      await gate;
      return response;
    },
    boardURL + filteredBoard + "&page=2",
    boardTitle,
  );
  const pane = page.locator("#thread-list-pane");
  const more = pane.getByRole("button", { name: "Board actions", exact: true });
  const menu = page.getByRole("menu", { name: "Board actions", exact: true });
  const item = menu.getByRole("menuitem", {
    name: "Refresh this board page",
    exact: true,
  });
  const filter = pane.getByRole("button", { name: /^Board filters ·/ });
  const pressRefresh = async (count: number) => {
    await more.focus();
    await more.press("ArrowDown");
    await expect(item).toBeFocused({ timeout: 1500 });
    await item.press("Enter");
    await expect.poll(() => requests.length).toBe(count);
    await expect(more).toBeFocused();
  };
  await pane.evaluate((node) => (node.scrollTop = 490));
  await more.focus();
  await more.press("ArrowDown");
  await expect(item).toBeFocused({ timeout: 1500 });
  const menuBounds = (await menu.boundingBox())!;
  const itemBounds = (await item.boundingBox())!;
  const menuFocus = await item.evaluate((node) => {
    const css = getComputedStyle(node);
    return {
      style: css.outlineStyle,
      reach: parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset),
    };
  });
  expect(menuBounds.x).toBeGreaterThan(0);
  expect(menuBounds.y + menuBounds.height).toBeLessThan(872);
  expect(menuBounds.x + menuBounds.width).toBeLessThan(783);
  expect(menuFocus.style).not.toBe("none");
  expect(itemBounds.x - menuBounds.x).toBeGreaterThanOrEqual(
    menuFocus.reach - 1,
  );
  expect(itemBounds.y - menuBounds.y).toBeGreaterThanOrEqual(
    menuFocus.reach - 1,
  );
  await info.attach("board-menu-783.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();

  delayNext();
  await pressRefresh(2);
  await filter.focus();
  await pane.evaluate((node) => (node.scrollTop = 650));
  const during = await visibleBoardRow(page);
  response = sampleBoard([101, ...longBoardIds]);
  release();
  await expect(
    pane.getByRole("link", { name: "Thread 101", exact: true }),
  ).toBeAttached();
  await expect(filter).toBeFocused();
  const focusedAfterRefresh = await filter.getAttribute("aria-label");
  const after = await visibleBoardRow(page, during.id);
  expect(after.offset, `Thread ${during.id} offset after refresh`).toBeCloseTo(
    during.offset,
    0,
  );

  delayNext();
  await pressRefresh(3);
  const vanished = pane.getByRole("link", {
    name: `Thread ${Number(after.id) + 2}`,
    exact: true,
  });
  await vanished.focus();
  const anchor = await visibleBoardRow(page);
  expect(anchor.id).not.toBe(String(Number(after.id) + 2));
  response = sampleBoard(
    longBoardIds.filter((id) => id !== Number(after.id) + 2),
  );
  release();
  await expect(vanished).toHaveCount(0);
  const fallback = pane.getByRole("link", {
    name: `Thread ${anchor.id}`,
    exact: true,
  });
  await expect(fallback).toBeFocused();
  const focusedAfterRemoval = await fallback.textContent();
  await info.attach("removal-fallback.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });

  gate = undefined;
  response = "<div id='ct'>Incomplete Board response</div>";
  await pressRefresh(4);
  const retry = pane.getByRole("button", {
    name: "Retry refresh",
    exact: true,
  });
  await expect(retry).toBeVisible();
  await expect(
    pane.getByRole("link", { name: "Thread 60", exact: true }),
  ).toBeAttached();
  response = sampleBoard([102, ...longBoardIds]);
  await retry.click();
  await expect(
    pane.getByRole("link", { name: "Thread 102", exact: true }),
  ).toBeAttached();
  expect(boardRequests(requests)).toEqual(
    Array.from({ length: 5 }, () => filteredRead("2")),
  );
  await info.attach("refresh-focus-and-scroll.json", {
    body: JSON.stringify({
      viewport: page.viewportSize(),
      menuBounds,
      itemBounds,
      menuFocus,
      focusedAfterRefresh,
      focusedAfterRemoval,
      during,
      after,
      anchor,
      requests: boardRequests(requests),
    }),
    contentType: "application/json",
  });
});

test("#140 filtered page 2 checks stage arrivals until reveal and Retry still checks page 1", async ({
  page,
  browser,
}, info) => {
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  await page.setViewportSize({ width: 783, height: 872 });
  await page.clock.install();
  let first = sampleBoard([42, 43, 44], 1);
  const requests = await open(
    page,
    (url) => {
      if (url.searchParams.get("mod") === "viewthread")
        return thread
          .replaceAll("Thread 42", "Thread 60")
          .replaceAll("tid=42", "tid=60");
      return url.searchParams.get("page") === "2"
        ? sampleBoard(longBoardIds)
        : first;
    },
    boardURL + filteredBoard + "&page=2",
    boardTitle,
  );
  const pane = page.locator("#thread-list-pane");
  const selected = pane.getByRole("link", { name: "Thread 60", exact: true });
  await selected.click();
  await expect(page.locator("#pid101")).toBeVisible();
  if (!(await pane.isVisible()))
    await page
      .getByRole("button", { name: "Threads pane", exact: true })
      .click();
  await expect(selected).toHaveAttribute("aria-current", "true");
  await pane.evaluate((node) => (node.scrollTop = 460));
  const before = await visibleBoardRow(page);
  const check = pane.getByRole("button", {
    name: "Check for new threads",
    exact: true,
  });
  const activateCheck = async () => {
    const bounds = (await check.boundingBox())!;
    await page.mouse.click(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2,
    );
  };
  const show = pane.getByRole("button", {
    name: "Show 1 new thread",
    exact: true,
  });
  await activateCheck();
  await expect.poll(() => boardRequests(requests).length).toBe(2);
  await expect(check).toBeEnabled();
  await expect(show).toHaveCount(0);
  const baseline = await visibleBoardRow(page, before.id);
  expect(
    baseline.offset,
    `Thread ${before.id} offset after baseline`,
  ).toBeCloseTo(before.offset, 0);
  first = sampleBoard([45, 42, 43, 44], 1);
  await activateCheck();
  await expect(show).toBeAttached();
  const staged = await visibleBoardRow(page, before.id);
  expect(staged.offset, `Thread ${before.id} offset after staging`).toBeCloseTo(
    before.offset,
    0,
  );
  await expect(selected).toHaveAttribute("aria-current", "true");
  await expect(
    pane.getByRole("link", { name: "Thread 45", exact: true }),
  ).toHaveCount(0);
  await info.attach("board-page-2-staged-arrivals.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  first = account() + "<div id='ct'>Incomplete Board response</div>";
  await activateCheck();
  const retry = pane.getByRole("button", { name: "Retry check", exact: true });
  await expect(retry).toBeDisabled();
  first = sampleBoard([45, 42, 43, 44], 1);
  await page.clock.fastForward(121_000);
  await retry.click();
  await expect(retry).toHaveCount(0);
  await expect(check).toBeEnabled();
  await expect(show).toBeAttached();
  await expect(
    pane.getByRole("link", { name: "Thread 45", exact: true }),
  ).toHaveCount(0);
  await expect(selected).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#pid101")).toBeVisible();
  await show.click();
  await expect(
    pane.getByRole("link", { name: "Thread 45", exact: true }),
  ).toBeVisible();
  await expect(
    pane.getByRole("img", { name: "Page 1", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#pid101")).toBeVisible();
  await info.attach("board-page-1-revealed-arrivals.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  expect(boardRequests(requests)).toEqual([
    filteredRead("2"),
    filteredRead("1"),
    filteredRead("1"),
    filteredRead("1"),
    filteredRead("1"),
  ]);
  await info.attach("first-page-checks.json", {
    body: JSON.stringify({
      viewport: page.viewportSize(),
      before,
      staged,
      requests: boardRequests(requests),
    }),
    contentType: "application/json",
  });
});

test("#140 current-page refresh restores focus when the first visible Thread disappears or the Board empties", async ({
  page,
  browser,
}, info) => {
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  await page.setViewportSize({ width: 783, height: 872 });
  let response = sampleBoard([60, 61]);
  let gate = Promise.resolve();
  let release = () => {};
  const requests = await open(
    page,
    async () => {
      await gate;
      return response;
    },
    boardURL + filteredBoard + "&page=2",
    boardTitle,
  );
  const pane = page.locator("#thread-list-pane");
  const actions = pane.getByRole("button", {
    name: "Board actions",
    exact: true,
  });
  const refresh = page.getByRole("menuitem", {
    name: "Refresh this board page",
    exact: true,
  });
  const requestInFlight = async (count: number, id: number) => {
    gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await actions.press("ArrowDown");
    await refresh.press("Enter");
    await expect.poll(() => requests.length).toBe(count);
    expect((await visibleBoardRow(page)).id).toBe(String(id));
    const first = pane.getByRole("link", { name: `Thread ${id}`, exact: true });
    await first.focus();
    await expect(first).toBeFocused();
    await expect(pane.locator('[aria-current="true"].subject')).toHaveCount(0);
    return first;
  };
  const removed = await requestInFlight(2, 60);
  response = sampleBoard([61]);
  release();
  await expect(removed).toHaveCount(0);
  await expect(
    pane.getByRole("link", { name: "Thread 61", exact: true }),
  ).toBeFocused();
  await info.attach("refresh-focus-surviving-thread.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  const last = await requestInFlight(3, 61);
  response = sampleBoard([]).replace(
    '<table id="threadlisttableid"></table>',
    '<table id="threadlisttableid"><tbody><tr><td class="emp">本版块没有主题</td></tr></tbody></table>',
  );
  release();
  await expect(last).toHaveCount(0);
  await expect(actions).toBeFocused();
  expect(boardRequests(requests)).toEqual(
    Array.from({ length: 3 }, () => filteredRead("2")),
  );
  await info.attach("refresh-focus-empty-board.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
});
