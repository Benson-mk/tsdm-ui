import {
  test,
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import {
  chooseAttachments,
  revealWritingOptions,
  selectSourceEditor,
  writingDetailAction,
} from "./editor-controls";
import { readFileSync } from "node:fs";
import {
  boardURL,
  createSharedReplyFixture,
  origin,
  renderSharedReplyResponse,
} from "./shared-reply-fixture";

const author =
  "Long synthetic author name deliberately wider than the phone reply field so the native Post number still needs its own space even when the name extends across multiple full lines of text in the Thread Reader";
const postId = "4201";
const nativePost = `${origin}/forum.php?mod=redirect&goto=findpost&ptid=42&pid=${postId}`;
const visual = (page: Page) =>
  page.getByRole("textbox", { name: "Visual post content", exact: true });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const evidence = new WeakMap<Page, Awaited<ReturnType<typeof openFixture>>>();
const replyForms = (fixture: ReturnType<typeof createSharedReplyFixture>) =>
  fixture.requests.filter(
    ({ method, url }) =>
      method === "GET" && new URL(url).searchParams.get("action") === "reply",
  );
const sends = (fixture: ReturnType<typeof createSharedReplyFixture>) =>
  fixture.requests.filter(({ method }) => method === "POST");

type Category = "absent" | "defaulted" | "required";

async function openFixture(page: Page, category: Category = "absent") {
  const fixture = createSharedReplyFixture();
  const metrics: Record<string, unknown> = {};
  const unexpected: string[] = [];
  const state = { fixture, metrics, unexpected };
  evidence.set(page, state);
  const built = readFileSync("dist/tsdm-ui.user.js");
  const script = `${origin}/__reply-field.js`;
  await page.context().route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.href === script && request.method() === "GET")
      return route.fulfill({ contentType: "text/javascript", body: built });
    if (request.isNavigationRequest() && url.href === boardURL)
      return route.fulfill({
        contentType: "text/html",
        body: `<html><head><meta charset="utf-8"></head><body><script src="${script}"></script></body></html>`,
      });
    const mod = url.searchParams.get("mod");
    const action = url.searchParams.get("action");
    if (
      url.origin !== origin ||
      url.pathname !== "/forum.php" ||
      (request.method() === "GET"
        ? !["post", "forumdisplay", "viewthread"].includes(mod ?? "")
        : request.method() !== "POST" || mod !== "post" || action !== "reply")
    ) {
      unexpected.push(`${request.method()} ${url.href}`);
      fixture.requests.push({
        method: request.method(),
        url: url.href,
        body: request.postData(),
      });
      return route.abort();
    }
    const response = await renderSharedReplyResponse(fixture, {
      method: request.method(),
      url: url.href,
      body: request.postData(),
    });
    if (response.contentType === "application/json") {
      let { document } = JSON.parse(response.body) as { document: string };
      if ((action === "reply" || action === "edit") && category !== "absent") {
        const selected =
          action === "edit"
            ? fixture.saved.get("42")?.get("typeid")
            : category === "defaulted"
              ? "6"
              : "";
        const field = `<label>Category<select name="typeid"${category === "required" ? " required" : ""}><option value="">Choose a category</option><option value="3"${selected === "3" ? " selected" : ""}>Listening notes</option><option value="6"${selected === "6" ? " selected" : ""}>Soundtracks</option></select></label>`;
        document = document.replace("</textarea>", `</textarea>${field}`);
      }
      return route.fulfill({
        ...response,
        body: JSON.stringify({
          document: document
            .replaceAll("Other author", author)
            .replace(
              `<div id="post_${postId}">`,
              mod === "viewthread" && !fixture.saved.has("42")
                ? `<div id="post_4199"><div class="authi"><a href="home.php?mod=space&uid=8">Earlier author</a></div><a id="postnum4199"><em>1</em>#</a><div class="pcb">${Array.from({ length: 60 }, (_, i) => `<p>Earlier reading line ${i}</p>`).join("")}</div></div><div id="post_${postId}">`
                : `<div id="post_${postId}">`,
            ),
        }),
      });
    }
    return route.fulfill(response);
  });
  await page.goto(boardURL);
  await page.getByRole("link", { name: "Thread 42", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Thread 42", exact: true }),
  ).toBeVisible();
  return state;
}

async function addressPost(page: Page) {
  await button(page, `Post ${postId} actions`).press("Enter");
  await page
    .getByRole("menuitem", { name: "Reply", exact: true })
    .press("Enter");
}

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box!;
}

async function capture(page: Page, info: TestInfo, name: string) {
  await info.attach(`${name}.png`, {
    body: await page.screenshot(),
    contentType: "image/png",
  });
}

test.afterEach(async ({ page, browser }, info) => {
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  await info.attach("reply-field-observations.json", {
    body: JSON.stringify(
      { viewport: page.viewportSize(), ...evidence.get(page) },
      null,
      2,
    ),
    contentType: "application/json",
  });
  expect.soft(evidence.get(page)?.unexpected ?? []).toEqual([]);
  if (info.status !== info.expectedStatus) await capture(page, info, "failure");
});

test("#142 entry: reading is inert and one keyboard activation focuses each native reply target", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { fixture, metrics } = await openFixture(page);
  const entry = button(page, "Reply to thread");
  await expect(entry).toBeInViewport();
  expect(replyForms(fixture)).toEqual([]);
  await entry.press("Enter");
  await expect(visual(page)).toBeFocused();
  await page.keyboard.type("First words");
  await expect(visual(page)).toHaveText("First words");
  expect(replyForms(fixture)).toHaveLength(1);
  expect(new URL(replyForms(fixture)[0]!.url).searchParams.has("reppost")).toBe(
    false,
  );
  await addressPost(page);
  await expect.soft(visual(page)).toBeFocused({ timeout: 1500 });
  await expect(visual(page)).toHaveText("First words");
  const link = page.getByRole("link", {
    name: `Addressed to ${author} · Post ${postId}`,
  });
  await expect(link).toHaveAttribute("href", nativePost);
  // Measure the actual number glyphs, including text clipped by a parent box.
  const number = await link.evaluate((node, id) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      const start = text.textContent!.lastIndexOf(id);
      if (start < 0) continue;
      const range = document.createRange();
      range.setStart(text, start);
      range.setEnd(text, start + id.length);
      const rect = range.getBoundingClientRect();
      const clip = node.closest("strong")!.getBoundingClientRect();
      return {
        glyphs: rect.toJSON(),
        clip: clip.toJSON(),
        visible:
          rect.width > 0 &&
          rect.right <= clip.right + 1 &&
          rect.bottom <= clip.bottom + 1,
      };
    }
    return { visible: false };
  }, postId);
  metrics.number = number;
  expect.soft(number.visible).toBe(true);
  const before = replyForms(fixture).length;
  expect(
    new URL(replyForms(fixture).at(-1)!.url).searchParams.get("reppost"),
  ).toBe(postId);
  await addressPost(page);
  await expect.soft(visual(page)).toBeFocused({ timeout: 1500 });
  expect(replyForms(fixture)).toHaveLength(before);
  expect(sends(fixture)).toEqual([]);
  await capture(page, info, "addressed-phone");
});

test("#142 growth: an already visible addressed Post stays above a growing compact editor", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { fixture, metrics } = await openFixture(page);
  await addressPost(page);
  await expect(visual(page)).toBeFocused();
  const pane = page.locator(".reading-pane");
  const post = page.locator("#pid4201");
  // Keep the address fully visible and near the bottom before the field grows.
  // A preceding tall Post gives the Reader room to scroll in either direction.
  await pane.evaluate((reader) => {
    const target = reader.querySelector("#pid4201")!;
    reader.scrollTop +=
      target.getBoundingClientRect().bottom -
      reader.getBoundingClientRect().bottom +
      8;
  });
  const before = {
    pane: await bounds(pane),
    post: await bounds(post),
    editor: await bounds(visual(page)),
  };
  metrics.beforeGrowth = before;
  expect(before.post.y + before.post.height).toBeLessThanOrEqual(
    before.pane.y + before.pane.height,
  );
  await page.keyboard.insertText(
    "Wrapping visual reply text remains editable and grows the compact field. ".repeat(
      12,
    ),
  );
  await expect
    .poll(async () => (await bounds(visual(page))).height)
    .toBeGreaterThan(before.editor.height + 35);
  await expect
    .poll(async () => {
      const reader = await bounds(pane),
        target = await bounds(post);
      return target.y + target.height - reader.y - reader.height;
    })
    .toBeLessThanOrEqual(1);
  const after = {
    pane: await bounds(pane),
    post: await bounds(post),
    editor: await bounds(visual(page)),
  };
  metrics.afterGrowth = after;
  expect(after.post.y).toBeGreaterThanOrEqual(after.pane.y);
  expect(sends(fixture)).toEqual([]);
  await capture(page, info, "addressed-after-growth");
});

async function focusedField(editor: Locator) {
  await expect(editor).toBeFocused();
  await editor.evaluate(
    () =>
      new Promise<void>((ready) =>
        requestAnimationFrame(() => requestAnimationFrame(() => ready())),
      ),
  );
  return editor.evaluate((input) => {
    const outline = input.closest(".reply-input-row")!;
    const scroll = input.closest(".writing-content")!;
    const box = outline.getBoundingClientRect();
    const clip = scroll.getBoundingClientRect();
    const { outlineStyle, outlineWidth, outlineOffset, outlineColor } =
      getComputedStyle(outline);
    return {
      box: box.toJSON(),
      clip: clip.toJSON(),
      outlineStyle,
      outlineWidth,
      outlineOffset,
      outlineColor,
    };
  });
}

test("#142 continuity: the same field preserves source, options, attachment intent and target through modes, expansion and Park", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ forcedColors: "active" });
  const { fixture, metrics } = await openFixture(page, "defaulted");
  const fresh = await bounds(button(page, "Reply to thread"));
  metrics.resting = fresh;
  expect.soft(fresh.width).toBeGreaterThan(350);
  await addressPost(page);
  await expect(visual(page)).toBeFocused();
  const source = await selectSourceEditor(page);
  const text =
    "[b]Exact 原文[/b]\n[unknown=verbatim]kept byte for byte[/unknown]\nA long line of source with wrapping at the available phone width and enough text to occupy multiple visual lines.";
  const target = page.getByRole("link", {
    name: `Addressed to ${author} · Post ${postId}`,
  });
  await source.fill(text);
  await expect(source).toHaveValue(text);
  const compactSourceFocus = await focusedField(source);
  await expect(target).toHaveAttribute("href", nativePost);
  await revealWritingOptions(page);
  const signature = page.getByRole("checkbox", {
    name: "Signature",
    exact: true,
  });
  await signature.uncheck();
  const category = page.getByRole("combobox", {
    name: "Category",
    exact: true,
  });
  await category.selectOption("3");
  await signature.press("Escape");
  await chooseAttachments(page, {
    name: "exact-local-intent.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("synthetic selected bytes"),
  });
  const attachment = page.getByText("Selected · exact-local-intent.txt", {
    exact: true,
  });
  await expect(attachment).toBeVisible();
  await button(page, "Expand writing").click();
  const expanded = {
    input: await bounds(source),
    send: await bounds(button(page, "Send reply")),
  };
  metrics.expanded = expanded;
  expect
    .soft(expanded.send.y)
    .toBeGreaterThanOrEqual(expanded.input.y + expanded.input.height);
  await expect(source).toHaveValue(text);
  const sourceFocus = await focusedField(source);
  await capture(page, info, "expanded-source");
  await button(page, "Switch to visual editor").click();
  await expect(visual(page)).toContainText("Exact 原文");
  await expect(target).toHaveAttribute("href", nativePost);
  const visualFocus = await focusedField(visual(page));
  await capture(page, info, "expanded-visual");
  await expect(attachment).toBeVisible();
  await revealWritingOptions(page);
  await expect(signature).not.toBeChecked();
  await expect(category).toHaveValue("3");
  await category.press("Escape");
  await button(page, "Compact writing").click();
  const compactVisualFocus = await focusedField(visual(page));
  const focusStates = {
    compactSourceFocus,
    compactVisualFocus,
    sourceFocus,
    visualFocus,
  };
  metrics.focus = focusStates;
  for (const focus of Object.values(focusStates)) {
    expect.soft(focus.outlineStyle).toBe("solid");
    expect.soft(parseFloat(focus.outlineWidth)).toBeGreaterThanOrEqual(2);
    expect.soft(parseFloat(focus.outlineOffset)).toBeLessThanOrEqual(-2);
    expect.soft(focus.box.left).toBeGreaterThanOrEqual(focus.clip.left);
    expect.soft(focus.box.right).toBeLessThanOrEqual(focus.clip.right + 1);
    expect.soft(focus.box.top).toBeGreaterThanOrEqual(focus.clip.top);
    expect.soft(focus.box.bottom).toBeLessThanOrEqual(focus.clip.bottom + 1);
  }
  await selectSourceEditor(page);
  await expect(source).toBeFocused();
  await expect(source).toHaveValue(text);
  await expect(attachment).toBeVisible();
  await revealWritingOptions(page);
  await expect(signature).not.toBeChecked();
  await expect(category).toHaveValue("3");
  await signature.press("Escape");
  await (await writingDetailAction(page, "Return to reading")).press("Enter");
  await expect(source).toBeHidden();
  const parked = button(page, "Return to writing");
  await expect(parked).toBeFocused();
  await expect
    .soft(parked)
    .toHaveAccessibleDescription(`${author} · Post ${postId}`, {
      timeout: 1000,
    });
  const parkedBox = await bounds(parked);
  metrics.parked = parkedBox;
  expect.soft(parkedBox).toEqual(fresh);
  const parkedNumber = await bounds(
    parked.getByText(`· Post ${postId}`, { exact: true }),
  );
  metrics.parkedNumber = parkedNumber;
  expect(parkedNumber.x + parkedNumber.width).toBeLessThan(
    parkedBox.x + parkedBox.width,
  );
  const formCount = replyForms(fixture).length;
  await capture(page, info, "parked-addressed");
  await parked.press("Enter");
  await expect(source).toBeFocused();
  await expect(source).toHaveValue(text);
  await expect(attachment).toBeVisible();
  await expect(target).toHaveAttribute("href", nativePost);
  await revealWritingOptions(page);
  await expect(signature).not.toBeChecked();
  await expect(category).toHaveValue("3");
  metrics.resumed = {
    source: await source.inputValue(),
    category: await category.inputValue(),
    usesSignature: await signature.isChecked(),
    attachment: await attachment.textContent(),
    target: await target.getAttribute("href"),
  };
  expect(replyForms(fixture)).toHaveLength(formCount);
  expect(sends(fixture)).toEqual([]);
});

for (const variant of ["absent", "defaulted", "required"] as const) {
  test(`#142 Category ${variant}: current form controls and exact native dispatch`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const { fixture, metrics } = await openFixture(page, variant);
    await addressPost(page);
    await expect(visual(page)).toBeFocused();
    await page.keyboard.type("First line");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Second line");
    const category = page.getByRole("combobox", {
      name: "Category",
      exact: true,
    });
    const send = button(page, "Send reply");
    await expect.soft(category).toBeHidden({ timeout: 1000 });
    if (variant !== "required") {
      await revealWritingOptions(page);
      if (variant === "defaulted") {
        await expect.soft(category).toHaveValue("6");
        await expect
          .soft(
            page
              .getByRole("group", { name: "Current form options" })
              .getByRole("combobox", { name: "Category" }),
          )
          .toHaveValue("6", { timeout: 1000 });
        await category.press("Escape");
      } else {
        await expect(category).toHaveCount(0);
        await button(page, "Current form options").press("Escape");
      }
    }
    await send.click();
    if (variant === "required") {
      await expect.soft(category).toBeFocused({ timeout: 1500 });
      await expect.soft(category).toHaveAttribute("aria-invalid", "true");
      await expect
        .soft(
          page
            .getByRole("group", { name: "Current form options" })
            .getByRole("combobox", { name: "Category" }),
        )
        .toBeVisible({ timeout: 1000 });
      metrics.invalidFocus = await category.evaluate(
        (field) => (field.getRootNode() as ShadowRoot).activeElement === field,
      );
      expect(sends(fixture)).toHaveLength(0);
      await capture(page, info, "required-before-dispatch");
      await category.selectOption("3");
      await category.press("Escape");
      await send.click();
    }
    await expect(
      page.getByText(/Confirmed stored reply in thread 42/),
    ).toBeVisible();
    expect(sends(fixture)).toHaveLength(1);
    const sent = sends(fixture)[0]!;
    const fields = new URLSearchParams(sent.body!);
    expect(new URL(sent.url).searchParams.get("tid")).toBe("42");
    expect(Object.fromEntries(fields)).toMatchObject({
      message: "First line\nSecond line",
      reppid: postId,
      reppost: postId,
      formhash: "SYNTHETIC_RETAINED_TOKEN",
      replysubmit: "yes",
    });
    expect(fields.get("typeid")).toBe(
      variant === "absent" ? null : variant === "defaulted" ? "6" : "3",
    );
    await capture(page, info, "confirmed");
  });
}

test("#142 ordinary Park: visual writing returns in place and Meta+Enter sends explicitly", async ({
  page,
}, info) => {
  const { fixture, metrics } = await openFixture(page);
  const entry = button(page, "Reply to thread");
  const initial = await bounds(entry);
  await entry.click();
  await expect(visual(page)).toBeFocused();
  await page.keyboard.type("Ordinary visual reply");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Second line");
  await button(page, "Reply tools").click();
  await expect(button(page, "More writing actions")).toBeVisible({
    timeout: 1500,
  });
  await (await writingDetailAction(page, "Return to reading")).press("Enter");
  const parked = button(page, "Return to writing");
  await expect(parked).toBeFocused();
  expect(await bounds(parked)).toEqual(initial);
  await parked.press("Enter");
  await expect(visual(page)).toBeFocused();
  await button(page, "Expand writing").click();
  await expect(page.locator(".reading-pane")).toBeHidden();
  await (await writingDetailAction(page, "Return to reading")).press("Enter");
  await expect(parked).toBeFocused();
  await expect(page.locator(".reading-pane")).toBeVisible();
  await parked.press("Enter");
  await expect(visual(page)).toBeFocused();
  await expect(button(page, "Expand writing")).toBeVisible();
  expect(replyForms(fixture)).toHaveLength(1);
  expect(sends(fixture)).toEqual([]);
  await visual(page).press("Meta+Enter");
  await expect(
    page.getByText(/Confirmed stored reply in thread 42/),
  ).toBeVisible();
  expect(sends(fixture)).toHaveLength(1);
  const fields = new URLSearchParams(sends(fixture)[0]!.body!);
  metrics.submittedSource = fields.get("message");
  expect(fields.get("message")).toBe("Ordinary visual reply\nSecond line");
  expect(fields.has("reppost")).toBe(false);
  expect(fields.has("reppid")).toBe(false);
  await capture(page, info, "ordinary-confirmed");
});
