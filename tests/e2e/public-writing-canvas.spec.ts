import { readFileSync } from "node:fs";
import {
  expect,
  test,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { chooseAttachments } from "./editor-controls";
import {
  openSettings,
  closeSettingsToWorkspace,
  revealNavigation,
} from "./navigation-ui";

const origin = "https://www.tsdm39.com";
const directory = `${origin}/forum.php`;
const board = `${origin}/forum.php?mod=forumdisplay&fid=5`;
const newThread = `${origin}/forum.php?mod=post&action=newthread&fid=5`;
const draftList = `${origin}/home.php?mod=space&do=thread&view=me&type=thread&filter=save`;
const draftThread = `${origin}/forum.php?mod=viewthread&tid=42`;
const draftEdit = `${origin}/forum.php?mod=post&action=edit&fid=5&tid=42&pid=101`;
const script = `${origin}/__public-writing-canvas.js`;
const boardLabel =
  "音樂交流與完整寫作資料 Music discussion and complete writing resources";
const draftTitle = "Exact Forum draft";
const draftSource = "[unknown]完整文字[/unknown]\n[attach]88[/attach]";
const newSource = "[b]Exact source[/b]\n第二行 stays verbatim";
const member =
  '<div id="um"><strong><a href="home.php?mod=space&uid=7">Writer Seven</a></strong></div>';
const location = `<div id="pt"><a href="${board}">${boardLabel}</a></div>`;
const draftListBody = `${member}<a class="a" href="${draftList}">草稿箱</a><div class="tl"><form id="delform"><table><tbody><tr><th><a href="${draftThread}">${draftTitle}</a></th><td><a href="${board}">${boardLabel}</a></td></tr></tbody></table></form></div>`;
const draftThreadBody = `${member}${location}<div id="postlist"><h1><span id="thread_subject">${draftTitle}</span><span class="xg1">(草稿)</span></h1><div id="post_101"><div class="authi"><a href="home.php?mod=space&uid=7">Writer Seven</a></div><a id="postnum101"><em>1</em>#</a><div class="pcb"><p>Stored draft body</p></div><div class="po"><div class="pob"><a class="psave" href="forum.php?mod=misc&action=pubsave&tid=42">Publish</a></div></div></div></div>`;
const ownedReplyBody = `${member}${location}<div id="postlist"><h1 id="thread_subject">Existing Thread</h1><div id="post_101"><div class="authi"><a href="home.php?mod=space&uid=7">Writer Seven</a></div><a id="postnum101"><em>2</em>#</a><div class="pcb"><p>Owned Post body</p></div></div></div>`;
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const writer = (page: Page) =>
  page.getByRole("region", { name: "Writing context", exact: true });
const source = (page: Page) =>
  page.getByRole("textbox", { name: "Complete source", exact: true });
const review = (page: Page, draft = false) =>
  button(page, draft ? "Review saved draft publication" : "Review publication");
const responseURL = (url: string) => `${url}&tsdmapp=json`;

function form(draft = false) {
  const action = draft
    ? `${draftEdit}&editsubmit=yes`
    : `${newThread}&topicsubmit=yes`;
  return `${member}${location}<form id="postform" method="post" action="${action}"><input type="hidden" name="formhash" value="SYNTHETIC_TOKEN"><input type="hidden" name="posttime" value="1792550000"><input type="hidden" name="wysiwyg" value="0"><input type="hidden" id="postsave" name="save" value=""><input name="subject" value="${draft ? draftTitle : "Native title"}"><textarea name="message">${draft ? draftSource : ""}</textarea><select name="typeid"><option value="0">No category</option><option value="3"${draft ? " selected" : ""}>Listening</option></select><label><input type="checkbox" name="usesig" value="1" checked>Signature</label><input name="price" value="0">${draft ? '<input type="hidden" name="attachnew[88][description]" value="existing metadata">' : ""}<button type="submit" name="${draft ? "editsubmit" : "topicsubmit"}" value="yes">Publish</button><button type="button" onclick="$('postsave').value=1;$('postsubmit').click();">Save draft</button></form>`;
}

type Exchange = {
  method: string;
  url: string;
  body: string | null;
  navigation: boolean;
};
type Fixture = {
  queue: { request: Exchange; body: string }[];
  observed: (Exchange & { allowed: boolean })[];
};
const fixtures = new WeakMap<Page, Fixture>();
function allow(page: Page, url: string, body: string, navigation = false) {
  fixtures.get(page)!.queue.push({
    request: { method: "GET", url, body: null, navigation },
    body,
  });
}
function allowDraftRead(page: Page) {
  allow(page, draftList, draftListBody);
  allow(page, draftThread, draftThreadBody);
  allow(page, draftEdit, form(true));
}
async function open(page: Page, fromDirectory = false) {
  const fixture: Fixture = { queue: [], observed: [] };
  fixtures.set(page, fixture);
  allow(
    page,
    fromDirectory ? directory : board,
    `<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body><script src="${script}"></script></body></html>`,
    true,
  );
  allow(page, script, readFileSync("dist/tsdm-ui.user.js", "utf8"));
  if (fromDirectory)
    allow(
      page,
      `${directory}?tsdmapp=json`,
      `${member}<div class="bm bmw fl"><div class="bm_h"><h2>Community</h2></div><table><tr><td><h2><a href="${board}">${boardLabel}</a></h2></td></tr></table></div>`,
    );
  allow(
    page,
    responseURL(board),
    `${member}<div id="ct"><h1><a href="${board}">${boardLabel}</a></h1></div><table id="threadlisttableid"><tbody id="normalthread_42"><tr><th><a class="xst" href="${draftThread}">Existing Thread</a></th></tr></tbody></table>`,
  );
  await page.context().route("**/*", async (route) => {
    const request = route.request();
    const actual = {
      method: request.method(),
      url: request.url(),
      body: request.postData(),
      navigation: request.isNavigationRequest(),
    };
    const next = fixture.queue[0];
    const allowed =
      next?.request.method === actual.method &&
      next.request.url === actual.url &&
      next.request.body === actual.body &&
      next.request.navigation === actual.navigation;
    fixture.observed.push({ ...actual, allowed });
    if (!allowed) return route.abort();
    fixture.queue.shift();
    return route.fulfill({
      body: next.body,
      contentType:
        actual.url === script ? "text/javascript" : "text/html; charset=utf-8",
    });
  });
  await page.goto(fromDirectory ? directory : board);
  if (fromDirectory)
    await page.getByRole("link", { name: boardLabel, exact: true }).click();
  await expect(button(page, "New thread")).toBeVisible();
}

test.beforeEach(async ({ browser }, info) => {
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
});
test.afterEach(async ({ page }, info) => {
  const fixture = fixtures.get(page);
  if (!fixture) return;
  const { queue, observed } = fixture;
  await info.attach("strict-http-ledger.json", {
    body: JSON.stringify({
      observed,
      unconsumed: queue.map(({ request }) => request),
    }),
    contentType: "application/json",
  });
  expect.soft(observed.filter(({ allowed }) => !allowed)).toEqual([]);
  expect.soft(queue.map(({ request }) => request)).toEqual([]);
});

async function sample(
  page: Page,
  info: TestInfo,
  phase: string,
  reviewName = "Review publication",
) {
  const geometry = await writer(page).evaluate((node, actionName) => {
    const root = node.getRootNode() as ShadowRoot;
    const bounds = (element: Element | null) =>
      (element?.getBoundingClientRect() ?? new DOMRect()).toJSON();
    const active = root.activeElement;
    const fields = node.querySelector<HTMLElement>(".writing-content")!;
    const heading = node.querySelector("h1");
    const park = [...node.querySelectorAll("button")].find(
      (control) => control.textContent?.trim() === "Park & return",
    );
    return {
      writer: bounds(node),
      fields: bounds(fields),
      fieldScroll: { height: fields.scrollHeight, top: fields.scrollTop },
      heading: bounds(heading),
      park: bounds(park ?? null),
      review: bounds(
        [...node.querySelectorAll("button")].find(
          (control) =>
            (control.getAttribute("aria-label") ??
              control.textContent?.trim()) === actionName,
        ) ?? null,
      ),
      title: bounds(node.querySelector("input:not([type])")),
      category: bounds(node.querySelector("select")),
      editor: bounds(node.querySelector(".post-editor")),
      destinations: bounds(root.querySelector(".destination-bar")),
      focus: active?.getAttribute("aria-label") ?? active?.tagName,
      pageWidth: document.documentElement.scrollWidth,
      viewport: {
        top: window.visualViewport?.offsetTop ?? 0,
        height: window.visualViewport?.height ?? innerHeight,
        width: innerWidth,
      },
    };
  }, reviewName);
  await info.attach(`${phase}-geometry.json`, {
    body: JSON.stringify(geometry),
    contentType: "application/json",
  });
  await info.attach(`${phase}-ax.txt`, {
    body: await writer(page).ariaSnapshot(),
    contentType: "text/plain",
  });
  await info.attach(`${phase}.png`, {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  return geometry;
}

function expectCanvas(
  geometry: Awaited<ReturnType<typeof sample>>,
  insets = { top: 0, right: 0, bottom: 0, left: 0 },
) {
  const { viewport, heading, park, fields, review, destinations } = geometry;
  expect.soft(geometry.writer.width).toBe(viewport.width);
  expect.soft(geometry.pageWidth).toBe(viewport.width);
  expect.soft(destinations.height).toBe(0);
  expect.soft(heading.height).toBeGreaterThan(0);
  expect.soft(heading.top).toBeGreaterThanOrEqual(viewport.top + insets.top);
  expect.soft(heading.bottom).toBeLessThanOrEqual(fields.top);
  expect.soft(fields.height).toBeGreaterThanOrEqual(88);
  expect.soft(fields.bottom).toBeLessThanOrEqual(review.top);
  expect.soft(park.height).toBeGreaterThanOrEqual(44);
  expect.soft(park.bottom).toBeLessThanOrEqual(fields.top);
  expect.soft(review.height).toBeGreaterThanOrEqual(44);
  expect
    .soft(review.bottom)
    .toBeLessThanOrEqual(viewport.top + viewport.height - insets.bottom);
  for (const item of [
    heading,
    park,
    review,
    geometry.title,
    geometry.category,
    geometry.editor,
  ]) {
    expect.soft(item.left).toBeGreaterThanOrEqual(insets.left);
    expect.soft(item.right).toBeLessThanOrEqual(viewport.width - insets.right);
  }
}

async function parkAndReturn(page: Page) {
  const park = button(page, "Park & return");
  await expect.soft(park).toBeInViewport({ timeout: 750 });
  const action = (await park.isVisible())
    ? park
    : button(page, "Return to reading");
  await action.press("Enter");
  await expect(writer(page)).toBeHidden();
  const resume = button(page, "Return to writing");
  await expect(resume).toBeInViewport();
  await expect.soft(resume).toBeFocused({ timeout: 750 });
  await resume.press("Enter");
  await expect(source(page)).toBeFocused();
}

async function viewportOverride(page: Page) {
  await page.addInitScript(() => {
    const viewport = window.visualViewport!;
    window.addEventListener("canvas-test-viewport", (event) => {
      const { height, offsetTop } = (event as CustomEvent).detail;
      Object.defineProperties(viewport, {
        height: { configurable: true, value: height },
        offsetTop: { configurable: true, value: offsetTop },
      });
      viewport.dispatchEvent(new Event("resize"));
    });
  });
}

test("REVIEW126.writer-history: Back and Forward restore the destination before deliberate return to exact writing", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 768 });
  await open(page, true);
  allow(page, responseURL(newThread), form());
  await button(page, "New thread").press("Enter");
  await expect(source(page)).toBeFocused();
  const title = page.getByRole("textbox", { name: "Title", exact: true });
  const category = page.getByRole("combobox", { name: "Category" });
  const signature = writer(page).getByRole("checkbox", { name: "Signature" });
  await title.fill("Original title 原文");
  await category.selectOption("3");
  await source(page).fill(newSource);
  await signature.uncheck();
  await chooseAttachments(page, {
    name: "retained-intent.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Locally selected only"),
  });
  await sample(page, info, "writing-before-back");
  const directoryOverview = page.getByRole("region", {
    name: "Boards overview",
  });
  const list = page.getByRole("region", { name: "Thread results" });
  await page.goBack();
  await expect.soft(directoryOverview).toBeInViewport({ timeout: 1000 });
  await expect.soft(source(page)).toBeHidden({ timeout: 1000 });
  await info.attach("directory-after-back.png", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await page.goForward();
  await expect.soft(list).toBeInViewport({ timeout: 1000 });
  await expect.soft(source(page)).toBeHidden({ timeout: 1000 });
  const resume = button(page, "Return to writing");
  await expect.soft(resume).toBeVisible({ timeout: 1000 });
  if (await resume.isVisible()) await resume.press("Enter");
  await expect(source(page)).toHaveValue(newSource);
  await expect(title).toHaveValue("Original title 原文");
  await expect(category).toHaveValue("3");
  await expect(signature).not.toBeChecked();
  await expect(
    writer(page)
      .getByText(/retained-intent\.txt/)
      .first(),
  ).toBeVisible();
  await expect(
    writer(page).getByRole("group", { name: "Writing destination" }),
  ).toContainText("Board 5");
  await sample(page, info, "writing-deliberately-resumed");
});

for (const width of [390, 768]) {
  test(`CANVAS132.new-${width}: initial and parked New thread have a full fields canvas and effect-free return`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 768 });
    await open(page);
    allow(page, responseURL(newThread), form());
    await button(page, "New thread").press("Enter");
    await expect(source(page)).toBeFocused();
    await expect(writer(page).getByRole("heading", { level: 1 })).toHaveText(
      `New thread in ${boardLabel}`,
    );
    await expect(
      writer(page).getByRole("group", { name: "Writing destination" }),
    ).toContainText("Board 5");
    await expect
      .soft(page.getByRole("link", { name: "Existing Thread" }))
      .toBeHidden({ timeout: 750 });
    const initial = await sample(page, info, "initial");
    expectCanvas(initial);
    expect.soft(initial.title.top).toBeGreaterThanOrEqual(initial.fields.top);
    expect
      .soft(initial.category.bottom)
      .toBeLessThanOrEqual(initial.fields.bottom);
    await page
      .getByRole("textbox", { name: "Title", exact: true })
      .fill("An exact local title");
    await page
      .getByRole("combobox", { name: "Category", exact: true })
      .selectOption("3");
    await source(page).fill(newSource);
    const signature = writer(page).getByRole("checkbox", {
      name: "Signature",
      exact: true,
    });
    await signature.uncheck();
    const ident = await source(page).elementHandle();
    await chooseAttachments(page, {
      name: "intent.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("locally selected bytes"),
    });
    await expect(
      writer(page)
        .getByText(/intent\.txt/)
        .first(),
    ).toBeVisible();
    await parkAndReturn(page);
    await expect(
      page.getByRole("textbox", { name: "Title", exact: true }),
    ).toHaveValue("An exact local title");
    await expect(
      page.getByRole("combobox", { name: "Category", exact: true }),
    ).toHaveValue("3");
    await expect(source(page)).toHaveValue(newSource);
    await expect(signature).not.toBeChecked();
    await expect(
      writer(page)
        .getByText(/intent\.txt/)
        .first(),
    ).toBeVisible();
    expect(
      await source(page).evaluate((node, original) => node === original, ident),
    ).toBe(true);
    expectCanvas(await sample(page, info, "returned"));
    if (width === 768) {
      await page.setViewportSize({ width: 960, height: 768 });
      await expect(button(page, "Return to reading")).toBeVisible();
      await expect(source(page)).toBeFocused();
      await page.setViewportSize({ width: 959, height: 768 });
      await expect(button(page, "Park & return")).toBeVisible();
      await expect(source(page)).toBeFocused();
      expect(
        await source(page).evaluate(
          (node, original) => node === original,
          ident,
        ),
      ).toBe(true);
      expectCanvas(await sample(page, info, "breakpoint-return"));
    }
    await review(page).press("Enter");
    await expect(
      page.getByText(/Finish uploads or explicitly remove pending selections/),
    ).toBeVisible();
    await button(page, "Remove local selection intent.txt").click();
    allow(page, responseURL(newThread), form());
    await source(page).press("Control+Enter");
    const prepared = page.getByRole("region", {
      name: "Prepared publication review",
    });
    await expect(prepared).toBeFocused();
    await expect(prepared).toContainText("An exact local title");
    await expect(prepared).toContainText(newSource);
    await expect(prepared).toContainText("Listening");
  });
}

for (const width of [390, 768]) {
  test(`CANVAS132.draft-${width}: the saved-draft writer keeps exact fields and its Review above the keyboard and safe area`, async ({
    page,
  }, info) => {
    await draftJourney(page, info, width);
  });
}

async function draftJourney(page: Page, info: TestInfo, width: number) {
  await page.setViewportSize({ width, height: 680 });
  if (width === 768) await page.emulateMedia({ forcedColors: "active" });
  const insets = { top: 24, right: 29, bottom: 22, left: 37 };
  const actionName = "Review saved draft publication";
  await viewportOverride(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { ...insets, bottomMax: insets.bottom },
  });
  await open(page);
  await openSettings(page);
  if (width === 390)
    await page.getByRole("radio", { name: "Dark", exact: true }).check();
  await page.getByLabel("Text size").press("End");
  await expect(page.getByLabel("Text size")).toHaveValue("150");
  await closeSettingsToWorkspace(page);
  await revealNavigation(page);
  await button(page, "Drafts").click();
  allow(page, responseURL(draftList), draftListBody);
  await button(page, "Load forum drafts").click();
  allowDraftRead(page);
  const resume = button(page, `Resume ${draftTitle}`);
  await resume.press("Enter");
  await expect(source(page)).toHaveValue(draftSource);
  await expect(writer(page).getByRole("heading", { level: 1 })).toHaveText(
    `Forum draft in ${boardLabel}`,
  );
  await expect(
    writer(page).getByRole("group", { name: "Writing destination" }),
  ).toContainText("Board 5 · Thread 42");
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveValue(draftTitle);
  await expect(
    page.getByRole("combobox", { name: "Category", exact: true }),
  ).toHaveValue("3");
  await expect(
    writer(page)
      .getByText(/Forum draft 42/i)
      .first(),
  ).toBeVisible();
  expectCanvas(await sample(page, info, "draft-start", actionName), insets);
  await page.evaluate(() =>
    window.dispatchEvent(
      new CustomEvent("canvas-test-viewport", {
        detail: { height: 376, offsetTop: 43 },
      }),
    ),
  );
  await expect(source(page)).toBeFocused();
  const short = await sample(page, info, "keyboard-open", actionName);
  expectCanvas(short, insets);
  expect.soft(short.fieldScroll.height).toBeGreaterThan(short.fields.height);
  const title: Locator = page.getByRole("textbox", {
    name: "Title",
    exact: true,
  });
  await title.focus();
  await expect(title).toBeInViewport();
  const titleFocused = await sample(page, info, "title-focus", actionName);
  expectCanvas(titleFocused, insets);
  expect(titleFocused.title.top).toBeGreaterThanOrEqual(
    titleFocused.fields.top,
  );
  expect(titleFocused.title.bottom).toBeLessThanOrEqual(
    titleFocused.fields.bottom,
  );
  expect.soft(titleFocused.heading).toEqual(short.heading);
  expect.soft(titleFocused.review).toEqual(short.review);
  await parkAndReturn(page);
  await expect(source(page)).toHaveValue(draftSource);
  await expect(title).toHaveValue(draftTitle);
  await expect(
    writer(page).getByRole("checkbox", { name: "Signature", exact: true }),
  ).toBeChecked();
  expectCanvas(await sample(page, info, "draft-returned", actionName), insets);
  allowDraftRead(page);
  await review(page, true).press("Enter");
  const prepared = page.getByRole("region", {
    name: "Prepared publication review",
  });
  await expect(prepared).toBeFocused();
  await expect(prepared).toBeInViewport();
  await expect(prepared).toContainText(draftTitle);
  await expect(prepared).toContainText(draftSource);
  await expect(
    prepared.getByRole("button", { name: "Confirm saved draft publication" }),
  ).toBeVisible();
  await prepared
    .getByRole("button", { name: "Cancel review and return to writing" })
    .press("Enter");
  await expect(source(page)).toBeFocused();
}

test("CANVAS132.edit: an owned Post keeps its exact canvas destination without inventing title or category fields", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 768 });
  await open(page);
  allow(page, responseURL(draftThread), ownedReplyBody);
  await page
    .getByRole("link", { name: "Existing Thread", exact: true })
    .click();
  const editBody = form(true)
    .replace(/<input name="subject"[^>]+>/, "")
    .replace(/<select name="typeid">.*?<\/select>/, "");
  allow(page, draftThread, ownedReplyBody);
  allow(page, draftThread, ownedReplyBody);
  allow(page, responseURL(draftEdit), editBody);
  await button(page, "Edit post 101").press("Enter");
  const heading = writer(page).getByRole("heading", {
    name: "Edit post 101",
    exact: true,
  });
  const destination = writer(page).getByRole("group", {
    name: "Writing destination",
  });
  await expect(heading).toBeInViewport();
  await expect(destination).toContainText(
    `${boardLabel} · Board 5 · Thread 42`,
  );
  await expect(
    writer(page).getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveCount(0);
  await expect(
    writer(page).getByRole("combobox", { name: "Category", exact: true }),
  ).toHaveCount(0);
  await expect(source(page)).toHaveValue(draftSource);
  await source(page).fill(`${draftSource}\nExact local edit`);
  await parkAndReturn(page);
  await expect(source(page)).toHaveValue(`${draftSource}\nExact local edit`);
  await expect(heading).toBeInViewport();
  await expect(destination).toContainText("Board 5 · Thread 42");
  await expect(button(page, "Review edit")).toBeInViewport();
  expectCanvas(await sample(page, info, "edit-returned", "Review edit"));
});
