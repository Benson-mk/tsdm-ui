import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const channel = process.env.TSDM_E2E_CHANNEL ?? "msedge";
assert.ok(["msedge", "chrome"].includes(channel));
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const baseline = await readFile(
  process.env.TSDM_REVIEW_BASE ?? "output/pr-135-a5939f5/tsdm-ui.user.js",
);
assert.equal(
  digest(baseline),
  "97ce6d3152c30a4d7cda2645cc4b6df9b815dcbe93759ce1ab1608db66d06f60",
);
const candidate = await readFile(
  process.env.TSDM_REVIEW_BUILD ?? "dist/tsdm-ui.user.js",
);
assert.notEqual(
  digest(candidate),
  digest(baseline),
  "Build the prototype userscript before replay.",
);
const parent = resolve("output/playwright/2026-12-04-forum-im");
await mkdir(parent, { recursive: true });
const output = await mkdtemp(join(parent, `comparison-${channel}-`));
const server = await createServer({
  configFile: resolve("vite.forum-im.config.ts"),
  server: { port: 0, open: false },
  logLevel: "error",
});
await server.listen();
const local = `http://127.0.0.1:${server.httpServer.address().port}`;
const preview = `${local}/src/layouts/forum-im/index.html`;
const { createFixture, origin, forum } = await server.ssrLoadModule(
  "/src/layouts/forum-im/fixture.ts",
);
const browser = await chromium.launch({ channel });
const receipt = {
  runtime: process.version,
  channel,
  browser: browser.version(),
  baseline: { bytes: baseline.length, sha256: digest(baseline) },
  prototype: { bytes: candidate.length, sha256: digest(candidate) },
  checks: [],
  captures: {},
  requests: {},
  errors: [],
  complete: false,
};
const button = (page, name) => page.getByRole("button", { name, exact: true });
const link = (page, name) => page.getByRole("link", { name, exact: true });
const box = async (locator) => {
  if (!(await locator.count())) return null;
  const rect = await locator.boundingBox();
  if (!rect) return null;
  return Object.fromEntries(
    Object.entries(rect).map(([key, value]) => [
      key,
      Math.round(value * 10) / 10,
    ]),
  );
};
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((done) =>
        globalThis.requestAnimationFrame(() =>
          globalThis.requestAnimationFrame(done),
        ),
      ),
  );
function check(label, condition) {
  assert.ok(condition, label);
  receipt.checks.push(label);
}
async function capture(page, name, targets = {}) {
  await settle(page);
  const boxes = {};
  for (const [label, locator] of Object.entries(targets))
    boxes[label] = await box(locator);
  const file = `${name}.png`;
  const image = await page.screenshot({ path: join(output, file) });
  receipt.captures[name] = {
    file,
    sha256: digest(image),
    viewport: page.viewportSize(),
    boxes,
  };
  return boxes;
}
const boardsButton = (page) => button(page, "Boards pane");
const headerNative = (page) =>
  link(page.locator(".header-navigation"), "Continue in native forum");
async function openBoards(page) {
  if (!(await page.locator("#boards-pane").isVisible()))
    await boardsButton(page).click();
}
async function destination(page, name) {
  if (await page.locator(".destination-bar").isVisible()) {
    if (name === "Messages")
      return button(page.locator(".destination-bar"), name).click();
    await button(page, "More").click();
    return button(page.getByRole("dialog"), name).click();
  }
  await openBoards(page);
  await button(page.locator("#boards-pane"), name).click();
}
async function session(label, viewport, built, run, variant = "index") {
  const context = await browser.newContext({
    viewport,
    offline: Boolean(built),
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  const fixture = createFixture();
  const external = [];
  page.on("pageerror", (error) =>
    receipt.errors.push(`${label}: ${error.message}`),
  );
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (!built && url.origin === local) return route.continue();
    if (!built || url.origin !== origin) {
      external.push(url.origin);
      return route.abort();
    }
    if (
      request.isNavigationRequest() &&
      request.method() === "GET" &&
      request.url() === forum
    )
      return route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><html><head><meta charset="utf-8"></head><body>Local forum fixture</body></html>',
      });
    const opts =
      request.method() === "POST"
        ? { method: "POST", body: request.postData() }
        : {};
    assert.ok(["GET", "POST"].includes(request.method()));
    const response = await fixture.request(url.href, opts);
    return route.fulfill({
      status: response.status,
      contentType: response.contentType,
      body: response.body,
    });
  });
  try {
    if (built) {
      await page.goto(forum);
      await page.addScriptTag({ content: built.toString() });
      await page.locator('.board-card[href*="fid=5"]').click();
    } else await page.goto(`${preview}?variant=${variant}`);
    await expect(page.locator(".board-identity h1")).toHaveText(
      "Soundtrack listening club",
    );
    await run(page, fixture.operations);
    check(`${label} used only the local fixture`, external.length === 0);
  } catch (error) {
    await capture(page, `${label}-failure`).catch(() => {});
    await writeFile(
      join(output, `${label}-failure.txt`),
      await page.locator("body").ariaSnapshot(),
    );
    throw error;
  } finally {
    receipt.requests[label] = { forumFixture: fixture.operations, external };
    await context.close();
  }
}
const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const row = (page) => page.locator('[data-thread-id="43"] .subject');
const buttonBottom = (r) => r.y + r.height;

async function boardJourney(page, name, redesigned) {
  const list = page.locator(".board-thread-list");
  const initial = await capture(page, `${name}-board`, {
    list,
    first: row(page),
    reader: page.locator(".conversation-region"),
  });
  await list.getByRole("button", { name: /^Thread details for Which/ }).click();
  await expect(list.locator("#row-43 dl")).toContainText("Hana");
  await list.getByRole("button", { name: /^Thread details for Which/ }).click();
  await button(page, "Board filters · 0").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Listening notes" })
    .click();
  await button(page, "Cancel").click();
  await row(page).click();
  await expect(page.locator("#pid4301")).toBeVisible();
  const split = await capture(page, `${name}-reader`, {
    list,
    reader: page.locator(".reading-pane"),
    reply: button(page, "Reply to thread"),
  });
  check(
    `${name} selects the Thread and keeps its independent Board list`,
    split.list.width > 200 && split.reader.width > split.list.width,
  );
  if (redesigned)
    check(
      `${name} gives discovery the unused reader width`,
      initial.reader === null && initial.list.width > split.list.width * 2,
    );
  await button(page, "Post 4302 actions").click();
  await page.getByRole("menuitem", { name: "Reply", exact: true }).click();
  const editor = page
    .locator(
      '.source-writing [contenteditable="true"], .source-writing textarea[name="message"]',
    )
    .first();
  await editor.fill("Retain these listening notes.");
  await expect(page.locator(".source-writing")).toContainText("4302");
  await capture(page, `${name}-exact-reply`, { editor });
  check(
    `${name} addressed writing is attached to Post 4302`,
    await editor.isVisible(),
  );
}
async function phoneReaderJourney(page, name, redesigned) {
  await row(page).click();
  const reply = button(page, "Reply to thread");
  await expect(reply).toBeVisible();
  const read = await capture(page, `${name}-phone-reading`, {
    reader: page.locator(".reading-pane"),
    header: page.locator(".workspace > header"),
    footer: page.locator(".destination-bar"),
  });
  await reply.click();
  const editor = page.getByRole("textbox", { name: "Visual post content" });
  await editor.fill("Listen again from the opening chord.");
  const compose = await capture(page, `${name}-phone-writing`, {
    reader: page.locator(".reading-pane"),
    composer: page.locator(".source-writing"),
    send: button(page, "Send reply"),
    footer: page.locator(".destination-bar"),
  });
  check(
    `${name} phone reply and reading share the available height`,
    read.reader.height > compose.reader.height &&
      compose.reader.height > 0 &&
      buttonBottom(compose.send) <= (compose.footer?.y ?? phone.height) &&
      Math.abs(
        buttonBottom(compose.composer) - (compose.footer?.y ?? phone.height),
      ) <= 2 &&
      (redesigned ? compose.footer === null : compose.footer.height > 0),
  );
}
async function personalJourney(page, requests, name, redesigned) {
  await destination(page, "Messages");
  if (redesigned)
    await expect(headerNative(page)).toHaveAttribute(
      "href",
      /do=pm&tsdm-native=1$/,
    );
  check(
    `${name} passive Messages makes no inbox request`,
    !requests.some((r) => r.path.includes("do=pm")),
  );
  await button(page, "Load messages").click();
  const peer = link(page, "Read private conversation with Mika");
  await expect(peer).toBeVisible();
  const peers = await capture(page, `${name}-peers`, {
    peer,
    navigation: page.locator(".destination-bar"),
    header: page.locator(".workspace > header"),
    list: page.locator(".messages-pane"),
  });
  if (redesigned) {
    check(
      `${name} first Peer action is in view and the list reaches the bottom edge`,
      peers.navigation === null &&
        buttonBottom(peers.peer) <= phone.height &&
        buttonBottom(peers.list) === phone.height,
    );
    const details = page.locator("#peer-9 summary");
    const before = requests.length;
    await details.click();
    await expect(page.locator("#peer-9 details p")).toContainText(
      "last eight bars",
    );
    await expect(page.locator("#peer-9 details a")).toHaveAttribute(
      "href",
      /touid=9.*tsdm-native=1/,
    );
    await details.click();
    check(
      `${name} full Peer preview and native handoff disclose locally`,
      requests.length === before,
    );
  }
  await peer.click();
  await expect(page.locator("#pmlist_101")).toBeVisible();
  if (redesigned)
    await expect(headerNative(page)).toHaveAttribute(
      "href",
      /subop=view&touid=9.*tsdm-native=1/,
    );
  await button(page, "Write private message").click();
  const message = page.getByRole("textbox", { name: "Private message text" });
  await message.fill("I have both recordings.");
  await page.setViewportSize({ width: 390, height: 485 });
  await capture(page, `${name}-private-short`, {
    editor: message,
    review: page.locator(".source-writing .primary-action"),
    navigation: page.locator(".destination-bar"),
  });
  await expect(page.locator(".private-dock")).toContainText("Mika");
  await page.setViewportSize(phone);
  await destination(page, "Notices");
  if (redesigned)
    await expect(headerNative(page)).toHaveAttribute(
      "href",
      /do=notice&tsdm-native=1$/,
    );
  await button(page, "Load notices").click();
  const noticeLink = page.locator("#notice-21 a").first();
  await expect(noticeLink).toBeVisible();
  await capture(page, `${name}-notices`, {
    noticeLink,
    navigation: page.locator(".destination-bar"),
  });
  await destination(page, "Search");
  const search = page.locator(".search-pane");
  const submit = search.getByRole("button", { name: "Search", exact: true });
  await expect(submit).toBeVisible();
  const geometry = await capture(page, `${name}-search`, {
    submit,
    navigation: page.locator(".destination-bar"),
  });
  if (redesigned)
    check(
      `${name} Search and its warning fit on the phone`,
      geometry.navigation === null &&
        buttonBottom(geometry.submit) <= phone.height,
    );
  const countQueries = () =>
    requests.filter((request) => request.method === "POST").length;
  if (redesigned) await page.locator(".search-advanced summary").click();
  await search.getByLabel("Keywords", { exact: true }).fill("piano");
  await search.getByLabel("Order", { exact: true }).selectOption("views");
  if (redesigned) {
    await page.locator(".search-advanced summary").click();
    await expect(page.locator(".search-advanced summary")).toContainText(
      "1 changed",
    );
  }
  check(`${name} editing criteria makes no submission`, countQueries() === 0);
  await submit.click();
  await expect(
    search.getByRole("link", {
      name: "Piano or strings for the final scene?",
      exact: true,
    }),
  ).toBeVisible();
  check(`${name} deliberate Search dispatches once`, countQueries() === 1);
  await destination(page, "Saved");
  if (redesigned)
    await expect(headerNative(page)).toHaveAttribute(
      "href",
      /do=favorite&type=thread&tsdm-native=1$/,
    );
  await button(page, "Load saved threads").click();
  await expect(page.locator("[data-favorite-id]").first()).toBeVisible();
  await destination(page, "Drafts");
  if (redesigned)
    await expect(headerNative(page)).toHaveAttribute(
      "href",
      /filter=save&tsdm-native=1$/,
    );
  await button(page, "Load forum drafts").click();
  await expect(button(page, "Resume Winter broadcast set list")).toBeVisible();
  check(
    `${name} private writing and personal list visits dispatch no other POST`,
    countQueries() === 1,
  );
}
async function previewJourney(page) {
  const workspace = await box(page.locator(".workspace"));
  check(
    "Desktop uses the full viewport for the workspace",
    workspace.y === 0 && buttonBottom(workspace) === desktop.height,
  );
  await chooseLayout(page, "Latest replies");
  await expect(page.locator(".latest-index")).toBeVisible();
  const latest = page.locator('.latest-index [data-thread-id="43"] a');
  await expect(latest).toHaveAttribute("href", /tid=43&page=1#pid4303$/);
  await capture(page, "variant-split");
  await latest.click();
  await expect(page.locator("#pid4303")).toHaveAttribute(
    "data-targeted",
    "true",
  );
  await expect(headerNative(page)).toHaveAttribute(
    "href",
    /tid=43&page=1&tsdm-native=1#pid4303$/,
  );
  await chooseLayout(page, "Reading focus");
  await expect(page.locator(".board-thread-list")).toBeHidden();
  await capture(page, "variant-focus-reader");
  await button(page, "Threads pane").click();
  await expect(row(page)).toBeVisible();
  await chooseLayout(page, "Board index");
  await expect(page).toHaveURL(/variant=index/);
  await expect(row(page)).toBeVisible();
  const editorName = page
    .locator(
      '.source-writing [contenteditable="true"], .source-writing textarea[name="message"]',
    )
    .first();
  await button(page, "Reply to thread").click();
  await editorName.fill("A line to retain through layout changes");
  await editorName.press("ArrowLeft");
  await expect(page).toHaveURL(/variant=index/);
  await chooseLayout(page, "Latest replies");
  await expect(editorName).toHaveText(
    "A line to retain through layout changes",
  );
  await chooseLayout(page, "Reading focus");
  await expect(editorName).toBeVisible();
  await chooseLayout(page, "Board index");
  check(
    "Switching layouts preserves the Thread, editor text and caret keys",
    await page.locator("#pid4303").isVisible(),
  );
  await openLayoutChoices(page);
  await page.getByText("Inspect prototype operations", { exact: true }).click();
  await expect(page.locator("#boards-pane pre")).toContainText(
    '"layout": "index"',
  );
  await headerNative(page).click();
  await expect(
    page.getByRole("dialog", { name: "Destination URL" }),
  ).toContainText("tsdm-native=1");
  await button(page, "Return to preview").click();
  await page.reload();
  await expect(page.locator(".workspace")).toHaveAttribute(
    "data-board-layout",
    "index",
  );
  check(
    "Three shareable layouts, exact Latest, manual pane controls and local handoff",
    true,
  );
}
async function openLayoutChoices(page) {
  await openBoards(page);
  const choices = page.locator(".preview-layout");
  if ((await choices.getAttribute("open")) === null)
    await choices.locator(":scope > summary").click();
  return choices;
}
async function chooseLayout(page, name) {
  const choices = await openLayoutChoices(page);
  await button(choices, name).press("Enter");
  if (page.viewportSize().width < 960) {
    await expect(page.locator(".pane-drawer")).toBeHidden();
    await expect(boardsButton(page)).toBeFocused();
  } else await expect(button(choices, name)).toBeFocused();
}
async function phonePreviewJourney(page) {
  const navigation = page.locator(".header-navigation");
  await expect(navigation.getByRole("button")).toHaveCount(2);
  await expect(headerNative(page)).toBeInViewport();
  await expect(
    navigation.getByRole("button", { name: "Boards pane" }),
  ).toBeInViewport();
  const navBounds = await box(navigation);
  check(
    "Phone navigation fits the existing header and Board rows reach the bottom edge",
    buttonBottom(navBounds) <= 64 &&
      buttonBottom(await box(page.locator(".board-thread-list"))) ===
        phone.height,
  );
  await boardsButton(page).click();
  await expect(
    page.getByRole("dialog").getByRole("button", { name: "Settings" }),
  ).toBeVisible();
  await capture(page, "variant-phone-boards");
  await page.keyboard.press("Escape");
  await chooseLayout(page, "Latest replies");
  await expect(page).toHaveURL(/variant=split/);
  await page.reload();
  await expect(page.locator(".workspace")).toHaveAttribute(
    "data-board-layout",
    "split",
  );
  await row(page).click();
  await button(page, "Reply to thread").click();
  const editor = page
    .locator(
      '.source-writing [contenteditable="true"], .source-writing textarea[name="message"]',
    )
    .first();
  await editor.fill("A phone reply beside navigation.");
  const boxes = await capture(page, "variant-phone-reply", {
    composer: page.locator(".source-writing"),
    send: page.locator(".source-writing .primary-action"),
    navigation,
  });
  check(
    "On the phone the ordinary composer owns the bottom edge and Send is fully visible",
    Math.abs(buttonBottom(boxes.composer) - phone.height) <= 2 &&
      buttonBottom(boxes.send) <= phone.height &&
      buttonBottom(boxes.navigation) <= 64,
  );
  await chooseLayout(page, "Board index");
  await expect(editor).toHaveText("A phone reply beside navigation.");
  await button(page, "Threads").click();
  await expect(row(page)).toBeInViewport();
  await row(page).click();
  await expect(editor).toHaveText("A phone reply beside navigation.");
  await destination(page, "Messages");
  await expect(button(page, "Load messages")).toBeInViewport();
  await button(navigation, "Threads").click();
  await expect(row(page)).toBeInViewport();
  check(
    "A phone Reader and Messages both return to the retained Thread list in one tap",
    true,
  );
}
async function edgeJourney(page, requests) {
  await page.locator("#tsdm-workspace").evaluate((host) => {
    for (const [side, size] of Object.entries({
      top: 26,
      left: 21,
      right: 25,
      bottom: 34,
    }))
      host.style.setProperty(`--safe-${side}`, `${size}px`);
  });
  await destination(page, "Settings");
  await page.getByLabel("Text size", { exact: true }).fill("150");
  await page.getByRole("radio", { name: "Dark", exact: true }).check();
  await page.getByLabel("Interface language").selectOption("zh-TW");
  await page.keyboard.press("Escape");
  await expect(page.locator("#tsdm-workspace")).toHaveAttribute(
    "data-theme",
    "dark",
  );
  const boards = page.locator("#boards-pane");
  await expect(boards).toBeVisible();
  await button(boards, "私訊").click();
  await page.locator(".messages-pane .list-load").click();
  const peer = page.locator("#peer-9 .peer-open");
  await expect(peer).toContainText("Mika");
  await button(page, "版塊面板").press("Enter");
  const selected = boards.locator('.main-destinations [aria-current="page"]');
  await expect(selected).toHaveCSS("background-color", "rgb(235, 245, 232)");
  await expect(selected.locator(".workspace-icon")).toHaveCSS(
    "color",
    "rgb(0, 0, 0)",
  );
  check(
    "Selected Messages uses the legacy black foreground on mint in Dark",
    true,
  );
  await page.keyboard.press("Escape");
  const loadCount = requests.length;
  await page.locator("#peer-9 summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#peer-9 details")).toHaveAttribute("open", "");
  check(
    "Keyboard reveals the full Peer preview without a read",
    requests.length === loadCount,
  );
  await page.keyboard.press("Enter");
  const boxes = await capture(page, "prototype-dark-large-insets", {
    peer,
    list: page.locator(".messages-pane"),
    menu: link(page.locator(".header-navigation"), "在原版論壇中繼續"),
    first: page.locator(".workspace > header .brand"),
  });
  check(
    "Edge-to-edge header protects top and lateral touch targets and the list occupies the bottom",
    buttonBottom(boxes.list) === 844 &&
      boxes.menu.y >= 26 &&
      boxes.first.x >= 21 &&
      boxes.menu.width >= 44 &&
      boxes.menu.x + boxes.menu.width <= 365,
  );
  await peer.click();
  await expect(page.locator("#pmlist_101")).toBeVisible();
  await page.locator(".private-dock-entry button").click();
  const editor = page.locator(".private-dock textarea");
  await editor.fill("保留這個段落\n第二行");
  await page.setViewportSize({ width: 390, height: 485 });
  const short = await capture(page, "prototype-dark-writing-insets", {
    editor,
    review: page.locator(".private-dock .primary-action"),
    dock: page.locator(".private-dock"),
  });
  check(
    "Enlarged Traditional Chinese private Review and writing fit the inset short viewport",
    short.editor.y >= 26 &&
      short.editor.height >= 44 &&
      buttonBottom(short.review) <= 485 - 34 &&
      buttonBottom(short.dock) === 485,
  );
  await expect(editor).toHaveValue("保留這個段落\n第二行");
  await page.emulateMedia({ forcedColors: "active" });
  await page.setViewportSize({ width: 768, height: 680 });
  const bounds = await capture(page, "prototype-tablet-forced-colors", {
    editor,
    review: page.locator(".private-dock .primary-action"),
    dock: page.locator(".private-dock"),
  });
  check(
    "Tablet navigation and private Review remain reachable in forced colors",
    bounds.review.width >= 44 &&
      buttonBottom(bounds.review) <= 680 - 34 &&
      buttonBottom(bounds.dock) === 680,
  );
  check(
    "Viewport, appearance and keyboard changes send no private message",
    requests.every((r) => r.method === "GET"),
  );
}
async function navigationJourney(page, requests) {
  const boards = boardsButton(page);
  await boards.press("Enter");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "All boards" })
    .click();
  const directory = page.getByRole("region", { name: "Boards overview" });
  const filter = directory.getByRole("searchbox", { name: "Filter boards" });
  await filter.fill("Cover art");
  await expect(
    directory.getByRole("link", { name: "Cover art studio" }),
  ).toBeVisible();
  await expect(
    directory.getByRole("link", { name: "Soundtrack listening club" }),
  ).toBeHidden();
  await filter.fill("");
  await directory
    .getByRole("link", { name: "Soundtrack listening club" })
    .click();
  await expect(row(page)).toBeVisible();
  await button(page, "Boards pane").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Close", exact: true })
    .click();
  await expect(button(page, "Boards pane")).toBeFocused();
  await expect(headerNative(page)).toHaveAttribute(
    "href",
    /fid=5.*tsdm-native=1/,
  );
  await boards.click();
  const account = page.locator(".account-details");
  await account.locator("summary").press("Enter");
  await expect(account.locator("p")).toContainText("Hana");
  await page.keyboard.press("Escape");
  await expect(boards).toBeFocused();

  await page.setViewportSize({ width: 959, height: 800 });
  await boards.press("Enter");
  await page.setViewportSize({ width: 960, height: 800 });
  await expect(page.locator(".pane-drawer")).toBeHidden();
  await expect(page.locator("#boards-pane")).toBeVisible();
  await expect(boards).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#boards-pane")).toBeHidden();
  await expect(boards).toBeFocused();
  check(
    "Directory filtering, Board drawer, account, native handoff and 959/960 focus are reachable",
    true,
  );

  for (const [theme, color] of [
    ["Light", "rgb(166, 198, 225)"],
    ["Alias", "rgb(166, 198, 225)"],
    ["Mono", "rgb(184, 184, 184)"],
    ["Dark", "rgb(166, 198, 225)"],
  ]) {
    await destination(page, "Settings");
    await page.getByRole("radio", { name: theme, exact: true }).check();
    await page.keyboard.press("Escape");
    await expect(page.locator(".navigation-settings")).toBeFocused();
    await page.keyboard.press("Escape");
    const header = page.locator(".board-header");
    await expect(header).toHaveCSS("background-color", color);
    await expect(header).toHaveCSS("color", "rgb(0, 0, 0)");
    await expect(row(page).locator("..")).toHaveCSS("box-shadow", "none");
    const area = await box(header);
    check(
      `${theme} Board uses the legacy Music fill at both screen edges and flat Thread rows`,
      area.x === 0 && area.width === 390,
    );
  }
  await row(page).click();
  await page.locator("#tsdm-workspace").evaluate((host) => {
    host.style.setProperty("--safe-left", "21px");
    host.style.setProperty("--safe-right", "25px");
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.locator("#pid4301")).toBeVisible();
  await expect(button(page, "Threads")).toBeInViewport();
  const targets = await capture(page, "prototype-small-reader-insets", {
    threads: button(page, "Threads"),
    boards,
    native: headerNative(page),
  });
  check(
    "320px Reader header targets fit the simulated lateral safe area",
    Object.values(targets).every(
      (r) =>
        r &&
        r.x >= 21 &&
        r.x + r.width <= 295 &&
        r.width >= 44 &&
        r.height >= 44,
    ),
  );
  await button(page, "Threads").press("Enter");
  await expect(row(page)).toBeVisible();
  check(
    "Directory, appearance and pane navigation use only fixture reads",
    requests.every((r) => r.method === "GET"),
  );
}
async function publicWriterJourney(page, requests) {
  await button(page, "New thread").click();
  const title = page.getByLabel("Title", { exact: true });
  await title.fill("Saturday score notes");
  await expect(page.getByRole("combobox", { name: "Category" })).toHaveValue(
    "3",
  );
  const draft = page.getByRole("textbox", {
    name: "Complete source",
    exact: true,
  });
  await draft.fill("Listen from the second verse.");
  await button(page, "Park & return").click();
  await expect(row(page)).toBeVisible();
  await button(page, "Return to writing").click();
  await expect(title).toHaveValue("Saturday score notes");
  await expect(draft).toHaveValue("Listen from the second verse.");
  await expect(page.locator(".source-writing")).toContainText("Hana (7)");
  await expect(page.locator(".source-writing h1")).toHaveText(
    "New thread in Board 5",
  );
  const publicWriter = await capture(page, "prototype-tablet-public-writing", {
    title,
    draft,
    review: page.locator(".source-writing .primary-action"),
  });
  check(
    "Tablet Park and return keep the author, Board, source and reachable Review",
    publicWriter.review.y + publicWriter.review.height <=
      page.viewportSize().height && requests.every((r) => r.method === "GET"),
  );
}
async function readerHeaderJourney(page) {
  const { width } = page.viewportSize();
  await row(page).click();
  const heading = page.locator(".conversation-heading");
  const title = heading.getByRole("heading", {
    name: "Which opening theme still stops you in your tracks?",
    exact: true,
  });
  const posts = page.locator(".reading-pane");
  const tools = heading.getByRole("group", { name: "Page and thread options" });
  const board = page.locator(".board-header");
  for (const [phase, scroll] of [
    ["open", 0],
    ["scrolled", 140],
  ]) {
    await posts.evaluate((node, y) => {
      node.scrollTop = y;
    }, scroll);
    await expect(heading).toHaveAttribute("data-compact", String(scroll > 0));
    const name = `header-${width}-${phase}`;
    const bounds = await capture(page, name, {
      heading,
      title,
      tools,
      board,
      posts,
      page: tools.getByRole("button", { name: /^Page 1/ }),
      refresh: button(tools, "Refresh thread"),
      more: button(tools, "More thread options"),
    });
    const firstLineCenter = await title.evaluate((node) => {
      const range = node.ownerDocument.createRange();
      range.setStart(node.firstChild, 0);
      range.setEnd(node.firstChild, 1);
      const rect = range.getBoundingClientRect();
      return rect.y + rect.height / 2;
    });
    receipt.captures[name].firstLineCenter = firstLineCenter;
    const sameRow = bounds.title.x + bounds.title.width <= bounds.tools.x + 1;
    for (const control of [bounds.page, bounds.refresh, bounds.more]) {
      assert.ok(control.width >= 44 && control.height >= 44);
      assert.ok(control.x + control.width <= width);
      if (scroll || width >= 768 || sameRow)
        assert.ok(
          sameRow &&
            Math.abs(firstLineCenter - (control.y + control.height / 2)) <= 2,
          `${name}: first title line at ${firstLineCenter}, control center at ${control.y + control.height / 2}`,
        );
      else assert.ok(control.y >= bounds.title.y + bounds.title.height);
    }
    check(
      `${width}px ${phase} Reader keeps the first title line aligned with its controls or gives a narrow expanded title its own row`,
      true,
    );
  }
  await posts.evaluate((node) => {
    node.scrollTop = 0;
  });
  await expect(heading).toHaveAttribute("data-compact", "false");
  await expect(title).toHaveText(
    "Which opening theme still stops you in your tracks?",
  );
  if (width !== 783) return;
  const list = page.locator(".board-thread-list");
  const about = board.getByRole("button", { name: /^About this board/ });
  const checkNew = button(board, "Check for new threads");
  await about.press("Enter");
  await list.evaluate((node) => {
    node.scrollTop = 230;
  });
  const disclosure = await capture(page, "header-783-about", {
    board,
    list,
    about,
    checkNew,
  });
  await expect(board.locator(".board-statistics")).toBeInViewport();
  const scrollTop = await list.evaluate((node) => node.scrollTop);
  const corners = await board.evaluate((node) => {
    const css = globalThis.getComputedStyle(node);
    return [
      css.borderTopLeftRadius,
      css.borderTopRightRadius,
      css.borderBottomLeftRadius,
      css.borderBottomRightRadius,
    ].map(parseFloat);
  });
  receipt.captures["header-783-about"].corners = corners;
  receipt.captures["header-783-about"].scrollTop = scrollTop;
  check(
    "The scrolled Board header keeps its top flush, rounds both lower corners and leaves at least half the list accessible with About open",
    scrollTop > 0 &&
      corners[0] === 0 &&
      corners[1] === 0 &&
      corners[2] > 0 &&
      corners[2] === corners[3] &&
      disclosure.board.x === disclosure.list.x &&
      disclosure.board.y === disclosure.list.y &&
      Math.abs(disclosure.board.width - disclosure.list.width) <= 1 &&
      disclosure.board.height < disclosure.list.height / 2,
  );
  await about.press("Enter");
  await expect(checkNew).toHaveText("");
  await expect(checkNew).toHaveAttribute("title", "Check for new threads");
  await expect(checkNew.locator("svg")).toBeVisible();
  const refreshGlyph = await button(tools, "Refresh thread")
    .locator("svg path")
    .getAttribute("d");
  assert.ok(refreshGlyph);
  await expect(checkNew.locator("svg path")).toHaveAttribute("d", refreshGlyph);
  const filter = await box(board.locator(".filter-trigger"));
  const pageIndicator = await box(board.getByRole("img", { name: "Page 1" }));
  const checkTarget = await box(checkNew);
  check(
    "The 300px Board pane shows a named refresh icon with a 44px target beside filters, pins and the page number",
    checkTarget.width >= 44 &&
      checkTarget.height >= 44 &&
      checkTarget.y === filter.y &&
      pageIndicator.y === filter.y,
  );
  const more = button(board, "Board actions");
  await more.press("Enter");
  const refresh = page.getByRole("menuitem", {
    name: "Refresh this board page",
    exact: true,
  });
  await expect(refresh).toBeInViewport();
  await capture(page, "header-783-board-actions", { board, refresh });
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
}
async function annotatedReaderJourney(page) {
  await row(page).click();
  await button(page, "Reply to thread").click();
  const editor = page.getByRole("textbox", { name: "Visual post content" });
  await editor.fill("Keep this reply to Thread 43.");
  const header = page.locator(".header-navigation");
  const list = page.locator(".board-thread-list");
  const boardHead = list.locator(".board-header");
  const tools = page.getByRole("group", { name: "Page and thread options" });
  const widths = [1013, 932, 919];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 872 });
    await capture(page, `marked-reader-${width}`, {
      navigation: header,
      board: boardHead,
      list,
      title: page.locator(".thread-heading h1"),
      tools,
      posts: page.locator(".reading-pane"),
      composer: page.locator(".reply-composer"),
      send: button(page, "Send reply"),
    });
  }
  for (const width of widths) {
    await page.setViewportSize({ width, height: 872 });
    const boards = boardsButton(page);
    const threads = button(header, "Threads pane");
    const native = headerNative(page);
    await expect(header.getByRole("button")).toHaveCount(2);
    await expect(header.getByRole("link")).toHaveCount(1);
    await expect(native).toHaveAttribute(
      "href",
      /viewthread&tid=43.*tsdm-native=1/,
    );
    for (const [control, label] of [
      [boards, "Boards"],
      [threads, "Threads"],
      [native, "Native forum"],
    ]) {
      await expect(control.getByText(label, { exact: true })).toBeVisible();
    }
    await threads.press("Enter");
    await expect(list).toBeHidden();
    await expect(editor).toHaveText("Keep this reply to Thread 43.");
    await threads.press("Enter");
    await expect(list).toBeVisible();
    const about = boardHead.getByRole("button", { name: /^About this board/ });
    const checkThreads = button(boardHead, "Check for new threads");
    const pageIndicator = boardHead.getByRole("img", { name: "Page 1" });
    await list.evaluate((node) => {
      node.scrollTop = 250;
    });
    for (const control of [
      about,
      checkThreads,
      pageIndicator,
      button(boardHead, "Board actions"),
    ])
      await expect(control).toBeInViewport();
    await expect(
      boardHead.getByRole("button", { name: /refresh/i }),
    ).toHaveCount(0);
    await button(boardHead, "Board actions").press("Enter");
    await expect(
      page.getByRole("menuitem", {
        name: "Refresh this board page",
        exact: true,
      }),
    ).toBeInViewport();
    await page.keyboard.press("Escape");
    await about.press("Enter");
    await expect(list.locator(".board-statistics")).toBeInViewport();
    const [boardBox, listBox] = await Promise.all([box(boardHead), box(list)]);
    check(
      `${width}px Board header keeps About, current page and both checks reachable while scrolling`,
      boardBox.height < listBox.height / 2,
    );
    await about.press("Enter");
    await list.evaluate((node) => {
      node.scrollTop = 0;
    });
    if (width >= 960) {
      await boards.click();
      await expect(page.locator("#boards-pane")).toBeHidden();
    }
    await boards.click();
    for (const name of [
      "Messages",
      "Search",
      "Saved",
      "Notices",
      "Drafts",
      "Settings",
    ])
      await expect(button(page.locator("#boards-pane"), name)).toBeVisible();
    if (width < 960) await page.keyboard.press("Escape");
    await native.click();
    await expect(
      page.getByRole("dialog", { name: "Destination URL" }),
    ).toContainText("mod=viewthread&tid=43");
    await button(page, "Return to preview").click();
    check(
      `${width}px header reaches Boards, Threads and the exact native Thread while retaining the reply`,
      await editor.isVisible(),
    );
  }
  const category = page.getByRole("combobox", {
    name: "Category",
    exact: true,
  });
  await expect(category).toBeHidden();
  await button(page, "Reply tools").click();
  await button(page, "Current form options").click();
  await expect(page.getByRole("checkbox", { name: "Signature" })).toBeChecked();
  await expect(category).toHaveCount(0);
  await page.keyboard.press("Escape");
  const pagePicker = button(tools, "Page 1");
  const refresh = button(tools, "Refresh thread");
  const more = button(tools, "More thread options");
  for (const control of [pagePicker, refresh, more]) {
    await expect(control.locator("svg")).toBeVisible();
    const bounds = await box(control);
    assert.ok(bounds.width >= 44 && bounds.height >= 44);
  }
  await pagePicker.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Thread pages" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(pagePicker).toBeFocused();
  await expect(button(page, "Reader activity details")).toHaveCount(0);
  await more.press("Enter");
  await expect(
    page.getByRole("region", { name: "Reader activity details" }),
  ).toContainText("No fresh check");
  await capture(page, "marked-reader-activity");
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await expect(editor).toHaveText("Keep this reply to Thread 43.");
  check(
    "Ordinary preview reply, native form options, 44px Reader icons and passive check details are independently reachable",
    true,
  );
}
async function replyDockJourney(page, requests) {
  const width = page.viewportSize().width;
  const editor = page.getByRole("textbox", { name: "Visual post content" });
  const writer = page.locator(".reply-composer");
  const field = writer.locator(".reply-field");
  const subject = "久石讓的弦樂編排 · Listening to the quiet parts";
  await page.locator('[data-thread-id="44"] .latest-reply').click();
  const post = page.locator("#pid4403");
  await expect(post).toHaveAttribute("data-targeted", "true");
  const entry = button(page, "Reply to thread");
  await expect(entry).toBeVisible();
  const idle = await capture(page, `reply-${width}-idle`, {
    entry,
    reader: page.locator(".conversation-region"),
  });
  const forms = () =>
    requests.filter(
      (r) => new URL(r.path, origin).searchParams.get("action") === "reply",
    ).length;
  assert.equal(forms(), 0);
  await entry.press("Enter");
  await expect(editor).toBeFocused();
  await expect(editor).toHaveAttribute("data-placeholder", "Reply to thread");
  const initialFormCount = forms();
  assert.ok(initialFormCount > 0);
  await editor.fill("Listen for the viola.");
  await button(page, "Post 4403 actions").click();
  await page.getByRole("menuitem", { name: "Reply", exact: true }).click();
  const target = writer.getByRole("group", { name: "Reply target" });
  const addressedLink = target.getByRole("link", {
    name: "Addressed to Yui · Post 4403",
    exact: true,
  });
  await expect(addressedLink).toBeVisible();
  await expect(editor).toHaveAttribute(
    "data-placeholder",
    "Reply to this post",
  );
  check(
    `${width}px the entire addressed Post number is visible`,
    await addressedLink.evaluate((link) => {
      const last = link.lastChild;
      if (!last?.textContent?.trimEnd().endsWith("4403")) return false;
      const range = link.ownerDocument.createRange();
      range.selectNodeContents(last);
      const bounds = link.getBoundingClientRect();
      const number = range.getBoundingClientRect();
      return number.width > 0 && number.right <= bounds.right + 1;
    }),
  );
  await expect(editor).toHaveText("Listen for the viola.");
  await expect(page.getByRole("menu")).toBeHidden();
  await settle(page);
  await expect(editor).toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.insertText(" I’ll bring headphones.");
  const addressedSource = "Listen for the viola. I’ll bring headphones.";
  await expect(editor).toHaveText(addressedSource);
  const compact = await capture(page, `reply-${width}-compact`, {
    field,
    editor,
    target,
    post,
    reader: page.locator(".reading-pane"),
    send: button(page, "Send reply"),
  });
  const checkRing = async (mode) => {
    const ring = await field.evaluate((node) => {
      const style = globalThis.getComputedStyle(node);
      const r = node.getBoundingClientRect();
      const outset = Math.max(
        0,
        parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth),
      );
      for (
        let ancestor = node.parentElement;
        ancestor;
        ancestor = ancestor.parentElement
      ) {
        const bounds = ancestor.getBoundingClientRect();
        const css = globalThis.getComputedStyle(ancestor);
        if (
          (css.overflowY !== "visible" &&
            (r.top - outset < bounds.top - 1 ||
              r.bottom + outset > bounds.bottom + 1)) ||
          (css.overflowX !== "visible" &&
            (r.left - outset < bounds.left - 1 ||
              r.right + outset > bounds.right + 1))
        )
          return false;
      }
      return (
        style.outlineStyle === "solid" &&
        parseFloat(style.outlineWidth) >= 2 &&
        outset === 0
      );
    });
    check(
      `${width}px ${mode} has a complete focus outline inside the scroll boundaries`,
      ring,
    );
  };
  await button(page, "Expand writing").click();
  await expect(editor).toBeFocused();
  const expanded = await capture(page, `reply-${width}-expanded`, {
    field,
    editor,
    target,
    send: button(page, "Send reply"),
  });
  await checkRing("expanded visual editing");
  await button(page, "Compact writing").click();
  await expect(editor).toBeFocused();
  await checkRing("compact visual editing");
  await button(page, "Reply tools").click();
  await button(page, "More writing actions").click();
  await page.getByRole("menuitem", { name: "Return to reading" }).click();
  const parked = button(page, "Return to writing");
  await expect(parked).toBeFocused();
  const resting = await capture(page, `reply-${width}-parked`, {
    entry: parked,
  });
  await parked.press("Enter");
  await expect(editor).toBeFocused();
  const prepared = forms();
  await destination(page, "All boards");
  const card = page
    .locator(".board-directory-item")
    .filter({ has: link(page, "Soundtrack listening club") });
  await capture(page, `reply-${width}-boards`, { card });
  check(
    `${width}px fresh, compact, expanded and parked replies use the same field width`,
    idle.entry.width > idle.reader.width * 0.8 &&
      [compact.field, expanded.field, resting.entry].every(
        (r) =>
          r &&
          Math.abs(r.width - idle.entry.width) <= 2 &&
          Math.abs(r.x - idle.entry.x) <= 2,
      ),
  );
  check(
    `${width}px the addressed Post fits entirely above the compact editor`,
    compact.post.y >= compact.reader.y - 1 &&
      buttonBottom(compact.post) <= buttonBottom(compact.reader) + 1,
  );
  await expect(page.locator(".bottom-resume")).toHaveCount(0);
  const otherBoard = page
    .locator(".board-directory-item")
    .filter({ has: link(page, "Cover art studio") });
  await expect(otherBoard.locator(".local-reply-links")).toHaveCount(0);
  await button(card, `Continue reply in ${subject}`).click();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveText(addressedSource);
  await expect(addressedLink).toBeVisible();
  check(
    `${width}px the owning Board resumes the original addressed reply without preparing it again`,
    forms() === prepared,
  );
  await openBoards(page);
  await link(page.locator("#boards-pane"), "Soundtrack listening club").click();
  await button(page, `Local draft · Continue reply in ${subject}`).click();
  await expect(editor).toBeFocused();
  await expect(target).toContainText("4403");
  check(
    `${width}px the matching Thread row resumes the draft without another form read`,
    forms() === prepared,
  );
  if (width < 768) await button(page, "Threads").click();
  await row(page).click();
  await expect(entry).toBeVisible();
  await entry.click();
  await editor.fill("Notes for the opening theme.");
  await button(page, "Reply tools").click();
  await button(page, "More writing actions").click();
  await page.getByRole("menuitem", { name: "Return to reading" }).click();
  await expect(parked).toBeFocused();
  await destination(page, "All boards");
  await card.locator("summary").click();
  await expect(button(card, `Continue reply in ${subject}`)).toBeVisible();
  await expect(
    button(
      card,
      "Continue reply in Which opening theme still stops you in your tracks?",
    ),
  ).toBeVisible();
  await destination(page, "Drafts");
  await button(page, `Continue reply in ${subject}`).click();
  await expect(editor).toHaveText(addressedSource);
  await expect(target).toContainText("4403");
  await page.emulateMedia({ forcedColors: "active" });
  await button(page, "Expand writing").click();
  await button(page, "Switch to source editor").click();
  const source = page.getByRole("textbox", {
    name: "Complete source",
    exact: true,
  });
  await expect(source).toBeFocused();
  await expect(source).toHaveAttribute("placeholder", "Reply to this post");
  await expect(source).toHaveValue(addressedSource);
  await checkRing("expanded source editing in forced colors");
  await button(page, "Compact writing").click();
  await expect(source).toBeFocused();
  await checkRing("compact source editing in forced colors");
  await capture(page, `reply-${width}-source-forced-colors`, { field, source });
  check(
    `${width}px two Thread drafts remain independently reachable through Boards and Drafts`,
    requests.every((r) => r.method === "GET"),
  );
}
try {
  for (const width of [783, 768, 767, 390]) {
    await session(
      `headers-${width}`,
      { width, height: width === 390 ? 844 : 872 },
      candidate,
      readerHeaderJourney,
    );
  }
  for (const viewport of [{ width: 1030, height: 872 }, phone]) {
    await session(
      `reply-${viewport.width}`,
      viewport,
      candidate,
      replyDockJourney,
    );
  }
  await session(
    "annotations",
    { width: 1013, height: 872 },
    null,
    annotatedReaderJourney,
  );
  for (const [name, build, redesigned] of [
    ["current", baseline, false],
    ["prototype", candidate, true],
  ]) {
    await session(`${name}-desktop`, desktop, build, (page) =>
      boardJourney(page, name, redesigned),
    );
    await session(`${name}-phone`, phone, build, (page, requests) =>
      personalJourney(page, requests, name, redesigned),
    );
    await session(`${name}-phone-reader`, phone, build, (page) =>
      phoneReaderJourney(page, name, redesigned),
    );
  }
  await session("layouts", desktop, null, previewJourney);
  await session("phone-layouts", phone, null, phonePreviewJourney);
  await session("edge", phone, candidate, edgeJourney);
  await session("navigation", phone, candidate, navigationJourney);
  await session(
    "public-writing",
    { width: 768, height: 720 },
    candidate,
    publicWriterJourney,
  );
  check("No uncaught page errors", receipt.errors.length === 0);
  receipt.complete = true;
} finally {
  await writeFile(
    join(output, "manifest.json"),
    JSON.stringify(receipt, null, 2) + "\n",
  );
  console.log(
    relative(process.cwd(), output),
    `${receipt.checks.length} checks`,
    `${Object.keys(receipt.captures).length} captures`,
  );
  await browser.close();
  await server.close();
}
