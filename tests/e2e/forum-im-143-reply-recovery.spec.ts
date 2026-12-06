import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import {
  chooseAttachments,
  revealWritingOptions,
  selectSourceEditor,
  waitForReplySaved,
  writingDetailAction,
} from "./editor-controls";
import { preparePostReply, revealNavigation } from "./navigation-ui";
import {
  boardURL,
  createSharedReplyFixture,
  origin,
  renderSharedReplyResponse,
  threadURL,
} from "./shared-reply-fixture";

const unrelatedBoard = `${origin}/forum.php?mod=forumdisplay&fid=9`;
const secondBoardPage = `${boardURL}&page=2`;
const forumDrafts = `${origin}/home.php?mod=space&do=thread&view=me&type=thread&filter=save`;
const account =
  '<div id="um"><strong><a href="home.php?mod=space&uid=7">Writer 7</a></strong></div>';
const titles = { "42": "Listening club", "43": "Film scores" };
type Thread = keyof typeof titles;
const soundtrackBoard = "Soundtrack listening club";
const soundtrackTitle = "Which opening theme still stops you in your tracks?";
const addressedThread = `${threadURL("43")}&page=1#pid4301`;
const nativeAddressedThread = `${threadURL("43")}&page=1&tsdm-native=1#pid4301`;
const source = (thread: Thread) =>
  `[b]Preserved ${thread}[/b]\n[unknown]留下[/unknown]`;
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const boardDrafts = (page: Page) =>
  page.getByRole("region", {
    name: "Local reply drafts on this Board",
    exact: true,
  });
const row = (page: Page, thread: Thread) =>
  page.locator(`[data-thread-id="${thread}"]`);
const drafts = (page: Page) =>
  page.getByRole("region", { name: "Local reply drafts", exact: true });
const isForumDraftList = (href: string) => {
  const url = new URL(href);
  return (
    url.origin === origin &&
    url.pathname === "/home.php" &&
    url.searchParams.get("filter") === "save"
  );
};
const evidence = new WeakMap<Page, Awaited<ReturnType<typeof openFixture>>>();

async function openFixture(page: Page, soundtrack = false) {
  const fixture = createSharedReplyFixture();
  const built = readFileSync("dist/tsdm-ui.user.js");
  const unexpected: string[] = [];
  const nativeNavigations: string[] = [];
  const script = `${origin}/__reply-recovery.js`;
  await page.context().route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const record = {
      url: url.href,
      method: request.method(),
      body: request.postData(),
    };
    if (url.href === script)
      return route.fulfill({ contentType: "text/javascript", body: built });
    if (
      soundtrack &&
      request.isNavigationRequest() &&
      url.searchParams.has("tsdm-native")
    ) {
      nativeNavigations.push(url.href);
      if (
        `${url.href}#pid4301` !== nativeAddressedThread ||
        request.method() !== "GET"
      ) {
        unexpected.push(`${request.method()} ${url.href}`);
        return route.abort();
      }
      return route.fulfill({
        contentType: "text/html",
        body: '<h1 id="pid4301">Native Post 4301</h1>',
      });
    }
    if (url.origin === origin && request.isNavigationRequest())
      return route.fulfill({
        contentType: "text/html",
        body: `<html><head><meta charset="utf-8"></head><body><script src="${script}"></script></body></html>`,
      });
    const mod = url.searchParams.get("mod");
    if (isForumDraftList(url.href) && request.method() === "GET") {
      fixture.requests.push(record);
      return route.fulfill({
        contentType: "text/html",
        body: `${account}<a class="a" href="${forumDrafts}">草稿箱</a><div class="tl"><form id="delform"><table><tbody><tr><th><a href="${threadURL("51")}">Server-owned draft</a></th><td><a href="${boardURL}">Music discussion</a></td></tr></tbody></table></form></div>`,
      });
    }
    if (
      request.method() !== "GET" ||
      url.origin !== origin ||
      url.pathname !== "/forum.php" ||
      !["forumdisplay", "viewthread", "post"].includes(mod ?? "")
    ) {
      fixture.requests.push(record);
      unexpected.push(`${request.method()} ${url.href}`);
      return route.abort();
    }
    if (mod === "viewthread" && url.searchParams.get("page") === "2") {
      fixture.requests.push(record);
      return route.fulfill({
        status: 503,
        body: "Synthetic thread read unavailable",
      });
    }
    const response = await renderSharedReplyResponse(fixture, record);
    if (response.contentType !== "application/json")
      return route.fulfill(response);
    let { document } = JSON.parse(response.body) as { document: string };
    for (const [thread, title] of Object.entries(titles))
      document = document.replaceAll(`>Thread ${thread}<`, `>${title}<`);
    if (mod === "post" && url.searchParams.get("action") === "reply")
      document = document.replace(
        "</textarea>",
        '</textarea><label>Category<select name="typeid"><option value="3">Listening notes</option><option value="6" selected>Soundtracks</option></select></label>',
      );
    if (soundtrack) {
      document = document
        .replaceAll("Music discussion", soundtrackBoard)
        .replaceAll(titles["43"], soundtrackTitle);
      if (mod === "forumdisplay")
        document = document.replace(threadURL("43"), addressedThread);
    }
    if (mod === "forumdisplay") {
      if (url.searchParams.get("page") === "2") {
        document = document.replace(
          /<tbody id="normalthread_43">.*?<\/tbody>/,
          "",
        );
        document = document.replaceAll(
          threadURL("42"),
          `${threadURL("42")}&page=2`,
        );
      }
      if (url.searchParams.get("fid") === "9")
        document = document
          .replaceAll(boardURL, unrelatedBoard)
          .replaceAll("Music discussion", "Unrelated Board");
    }
    return route.fulfill({ ...response, body: JSON.stringify({ document }) });
  });
  const state = {
    fixture,
    unexpected,
    nativeNavigations,
    sha256: createHash("sha256").update(built).digest("hex"),
  };
  evidence.set(page, state);
  await page.goto(boardURL);
  await expect(row(page, "42")).toBeVisible();
  return state;
}

async function writeReply(page: Page, thread: Thread) {
  await row(page, thread)
    .getByRole("link", { name: titles[thread], exact: true })
    .click();
  await preparePostReply(page, `${thread}01`);
  await (await selectSourceEditor(page)).fill(source(thread));
  await revealWritingOptions(page);
  await page
    .getByRole("checkbox", { name: "Signature", exact: true })
    .uncheck();
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("3");
  await chooseAttachments(page, {
    name: `intent-${thread}.txt`,
    mimeType: "text/plain",
    buffer: Buffer.from("synthetic attachment"),
  });
  await waitForReplySaved(page);
  await (await writingDetailAction(page, "Return to reading")).click();
  await expect(page.locator(".source-writing")).toBeHidden();
}

async function assertReply(page: Page, thread: Thread, unavailable = false) {
  await expect(await selectSourceEditor(page)).toHaveValue(source(thread));
  const link = page.getByRole("link", {
    name: `Addressed to Other author · Post ${thread}01`,
    exact: true,
  });
  await expect(link).toHaveAttribute(
    "href",
    `${origin}/forum.php?mod=redirect&goto=findpost&ptid=${thread}&pid=${thread}01`,
  );
  await revealWritingOptions(page);
  await expect(
    page.getByRole("checkbox", { name: "Signature", exact: true }),
  ).not.toBeChecked();
  await expect(
    page.getByRole("combobox", { name: "Category", exact: true }),
  ).toHaveValue("3");
  if (unavailable) {
    await expect(
      page.getByText(/File bytes are not retained across refresh/),
    ).toBeVisible();
    await expect(
      page.getByLabel(`Reattach intent-${thread}.txt`, { exact: true }),
    ).toBeVisible();
    await expect(button(page, `Remove intent-${thread}.txt`)).toBeVisible();
  } else {
    await expect(button(page, `Upload intent-${thread}.txt`)).toBeEnabled();
  }
}

async function capture(page: Page, info: TestInfo, name: string) {
  await info.attach(name, {
    body: await page.screenshot(),
    contentType: "image/png",
  });
}

test.afterEach(async ({ page, browser }, info) => {
  const state = evidence.get(page);
  if (!state) return;
  info.annotations.push({
    type: "browser-version",
    description: browser.version(),
  });
  const requests = state.fixture.requests;
  await info.attach("reply-recovery-requests.json", {
    body: JSON.stringify(
      {
        userscriptSha256: state.sha256,
        viewport: page.viewportSize(),
        counts: {
          all: requests.length,
          threadReads: requests.filter(
            ({ url }) => new URL(url).searchParams.get("mod") === "viewthread",
          ).length,
          replyForms: requests.filter(
            ({ url }) => new URL(url).searchParams.get("action") === "reply",
          ).length,
          forumDraftReads: requests.filter(({ url }) => isForumDraftList(url))
            .length,
          writes: requests.filter(({ method }) => method !== "GET").length,
        },
        requests,
        unexpected: state.unexpected,
        nativeNavigations: state.nativeNavigations,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
  await capture(page, info, "reply-recovery-final.png");
  expect(state.unexpected).toEqual([]);
  expect(requests.filter(({ method }) => method !== "GET")).toEqual([]);
});

test("IM143 Board ownership and direct resume retain the exact reply", async ({
  page,
  context,
}, info) => {
  await openFixture(page);
  await writeReply(page, "42");
  const other = await context.newPage();
  await other.goto(unrelatedBoard);
  await expect(
    other.getByRole("button", { name: "Unrelated Board", exact: true }),
  ).toBeVisible();
  await expect(row(other, "42")).toBeVisible();
  // The already loaded reply remains discoverable globally in Drafts.
  await expect(boardDrafts(other)).toHaveCount(0);
  await expect(
    row(other, "42").getByRole("button", { name: /local draft/i }),
  ).toHaveCount(0);
  await button(other, "Drafts").click();
  await expect(
    drafts(other).getByRole("button", {
      name: "Resume reply in Thread 42",
      exact: true,
    }),
  ).toBeVisible();
  await other.close();
  await expect(
    boardDrafts(page).getByRole("button", {
      name: "Resume reply in Listening club",
      exact: true,
    }),
  ).toBeVisible({ timeout: 3500 });
  await expect(boardDrafts(page).locator("summary")).toHaveCount(0);
  await capture(page, info, "owning-board-direct.png");
  await boardDrafts(page)
    .getByRole("button", {
      name: "Resume reply in Listening club",
      exact: true,
    })
    .press("Enter");
  await assertReply(page, "42");
});

test("IM143 Board chooser uses a Thread number when its title is unavailable", async ({
  page,
  context,
}, info) => {
  await openFixture(page);
  await writeReply(page, "42");
  await writeReply(page, "43");
  const other = await context.newPage();
  await other.goto(secondBoardPage);
  const chooser = boardDrafts(other);
  const trigger = chooser.getByText("Resume a local reply draft", {
    exact: true,
  });
  await expect(trigger).toBeVisible({ timeout: 3500 });
  const before = evidence.get(page)!.fixture.requests.length;
  await trigger.press("Enter");
  await expect(
    chooser.getByRole("button", {
      name: "Resume reply in Listening club",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    chooser.getByRole("button", {
      name: "Resume reply in Thread 43",
      exact: true,
    }),
  ).toBeVisible();
  expect(evidence.get(page)!.fixture.requests).toHaveLength(before);
  await capture(other, info, "board-chooser-number-fallback.png");
  await chooser
    .getByRole("button", { name: "Resume reply in Thread 43", exact: true })
    .press("Enter");
  await assertReply(other, "43", true);
  await button(other, "Send reply").click();
  await expect(
    other.getByText(
      "Finish uploads or explicitly remove pending selections before submitting.",
      { exact: true },
    ),
  ).toBeVisible();
  await capture(other, info, "unavailable-attachment-guard.png");
});

test("IM143 the Thread row resumes the exact addressed reply", async ({
  page,
}, info) => {
  await openFixture(page);
  await writeReply(page, "42");
  await row(page, "43")
    .getByRole("link", { name: titles["43"], exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: titles["43"], exact: true }),
  ).toBeVisible();
  const resume = row(page, "42").getByRole("button", {
    name: "Local draft · Resume reply in Listening club",
    exact: true,
  });
  await expect(resume).toBeVisible({ timeout: 3500 });
  await capture(page, info, "thread-row-resume.png");
  await resume.press("Enter");
  await assertReply(page, "42");
});

test("IM143 Drafts keeps local replies separate from loaded Forum drafts", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { fixture } = await openFixture(page);
  await writeReply(page, "42");
  await revealNavigation(page);
  await button(page, "Drafts").click();
  await expect(drafts(page)).toBeVisible({ timeout: 3500 });
  expect(
    fixture.requests.filter(({ url }) => isForumDraftList(url)),
  ).toHaveLength(0);
  await button(page, "Load forum drafts").click();
  const server = button(page, "Resume Server-owned draft");
  await expect(server).toBeVisible();
  await expect(
    drafts(page).getByRole("button", {
      name: "Resume Server-owned draft",
      exact: true,
    }),
  ).toHaveCount(0);
  await capture(page, info, "local-and-forum-drafts.png");
  await drafts(page)
    .getByRole("button", {
      name: "Resume reply in Listening club",
      exact: true,
    })
    .press("Enter");
  await assertReply(page, "42");
  expect(
    fixture.requests.filter(({ url }) => isForumDraftList(url)),
  ).toHaveLength(1);
});

test("IM143 failed Thread reading offers independent exact reply recovery", async ({
  page,
  context,
}, info) => {
  const { fixture } = await openFixture(page);
  await writeReply(page, "42");
  const other = await context.newPage();
  await other.goto(secondBoardPage);
  await row(other, "42")
    .getByRole("link", { name: titles["42"], exact: true })
    .click();
  await expect
    .poll(() =>
      fixture.requests.some(({ url }) => {
        const query = new URL(url).searchParams;
        return (
          query.get("mod") === "viewthread" &&
          query.get("tid") === "42" &&
          query.get("page") === "2"
        );
      }),
    )
    .toBe(true);
  await expect(
    other
      .getByRole("alert")
      .filter({ hasText: /network|unavailable|503/i })
      .first(),
  ).toBeVisible();
  if (await other.locator(".source-writing").isVisible())
    await (await writingDetailAction(other, "Return to reading")).click();
  const recover = button(
    other,
    "Resume reply in Listening club after failed Thread read",
  );
  await expect(recover).toBeVisible({ timeout: 3500 });
  await capture(other, info, "failed-thread-recovery.png");
  const before = fixture.requests.length;
  await recover.press("Enter");
  await assertReply(other, "42", true);
  expect(fixture.requests).toHaveLength(before);
  await capture(other, info, "reply-after-failed-thread.png");
});

test("IM143 Board resume keeps a competing legacy reply blocked for explicit choice", async ({
  page,
  context,
}, info) => {
  await openFixture(page);
  await writeReply(page, "42");
  const legacy = await page.evaluate(() => {
    const record = JSON.parse(
      sessionStorage.getItem("tsdm.workspace.recovery")!,
    );
    record.schema = 4;
    delete record.replyCheckpoints;
    delete record.replyDisposals;
    record.writing.source = "Different readable legacy source";
    record.writing.selection = { start: 0, end: 0, direction: "none" };
    return JSON.stringify(record);
  });
  const fresh = await context.newPage();
  await fresh.addInitScript(
    (raw) => sessionStorage.setItem("tsdm.workspace.recovery", raw),
    legacy,
  );
  await fresh.goto(boardURL);
  const resume = boardDrafts(fresh).getByRole("button", {
    name: "Resume reply in Listening club",
    exact: true,
  });
  await expect(resume).toBeVisible({ timeout: 3500 });
  await resume.press("Enter");
  const conflict = fresh.getByRole("region", {
    name: "Conflicting local reply drafts",
    exact: true,
  });
  await expect(conflict).toBeVisible();
  await expect(conflict).toContainText(
    "Choose a version to continue. Other versions are kept.",
  );
  const fields = conflict.getByRole("textbox");
  await expect(fields).toHaveCount(2);
  const sources = await fields.evaluateAll((fields) =>
    fields.map((field) => (field as HTMLTextAreaElement).value),
  );
  expect(sources).toEqual(
    expect.arrayContaining([source("42"), "Different readable legacy source"]),
  );
  await expect(button(fresh, "Send reply")).toBeDisabled();
  await capture(fresh, info, "conflict-after-board-resume.png");
});

test("IM143 a reply arriving from another tab can be resumed on its already open Thread", async ({
  page,
  context,
}) => {
  await openFixture(page);
  await row(page, "42")
    .getByRole("link", { name: titles["42"], exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: titles["42"], exact: true }),
  ).toBeVisible();
  const other = await context.newPage();
  await other.goto(boardURL);
  await writeReply(other, "42");
  await other.close();
  const resume = row(page, "42").getByRole("button", {
    name: "Local draft · Resume reply in Listening club",
    exact: true,
  });
  await expect(resume).toBeVisible({ timeout: 3500 });
  await resume.press("Enter");
  await assertReply(page, "42", true);
});

test("IM144 phone: Soundtrack Board to addressed reply, Drafts, owning Board resume and native Post", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { fixture, nativeNavigations } = await openFixture(page, true);
  const results = page.getByRole("region", {
    name: "Thread results",
    exact: true,
  });
  const thread = row(page, "43").getByRole("link", {
    name: soundtrackTitle,
    exact: true,
  });
  const heading = page.getByRole("heading", {
    name: soundtrackTitle,
    exact: true,
  });
  const native = page.getByRole("link", {
    name: "Continue in native forum",
    exact: true,
  });
  const target = page.getByRole("link", {
    name: "Addressed to Other author · Post 4301",
    exact: true,
  });
  const targetHref = `${origin}/forum.php?mod=redirect&goto=findpost&ptid=43&pid=4301`;
  const signature = page.getByRole("checkbox", {
    name: "Signature",
    exact: true,
  });
  const category = page.getByRole("combobox", {
    name: "Category",
    exact: true,
  });
  const file = "opening-theme-notes.txt";
  const upload = button(page, `Upload ${file}`);
  const text = "Listening notes\n[b]Exact 原文[/b]\n[unknown]留下[/unknown]";

  await expect(
    page.getByRole("heading", { name: soundtrackBoard, exact: true }),
  ).toBeVisible();
  await expect(heading).toHaveCount(0);
  await expect(thread).toBeVisible();
  await capture(page, info, "01-soundtrack-board.png");
  await thread.press("Enter");
  await expect(heading).toBeVisible();
  await expect(results).toBeHidden();
  await expect(
    page.getByRole("article", { name: "Post 4301", exact: true }),
  ).toBeFocused();
  await expect(native).toHaveAttribute("href", nativeAddressedThread);
  const beforeAddressing = fixture.requests.slice();
  expect(
    beforeAddressing.map(({ url }) => {
      const { searchParams } = new URL(url);
      return [
        searchParams.get("mod"),
        searchParams.get("fid"),
        searchParams.get("tid"),
      ];
    }),
  ).toEqual([
    ["forumdisplay", "5", null],
    ["viewthread", null, "43"],
  ]);

  await preparePostReply(page, "4301", "keyboard");
  const visual = page.getByRole("textbox", {
    name: "Visual post content",
    exact: true,
  });
  await expect(visual).toBeFocused();
  await page.keyboard.type("Listening notes");
  await expect(visual).toHaveText("Listening notes");
  const editor = await selectSourceEditor(page);
  await editor.fill(text);
  await expect(target).toHaveAttribute("href", targetHref);
  await revealWritingOptions(page);
  await expect(category).toHaveValue("6");
  await expect(signature).toBeChecked();
  await category.selectOption("3");
  await signature.uncheck();
  await chooseAttachments(page, {
    name: file,
    mimeType: "text/plain",
    buffer: Buffer.from("Opening theme notes, local only"),
  });
  await expect(upload).toBeEnabled();
  const [form] = fixture.requests.slice(beforeAddressing.length);
  expect(fixture.requests).toHaveLength(3);
  const params = new URL(form!.url).searchParams;
  expect([
    form!.method,
    form!.body,
    params.get("mod"),
    params.get("action"),
    params.get("fid"),
    params.get("tid"),
    params.get("reppost"),
  ]).toEqual(["GET", null, "post", "reply", "5", "43", "4301"]);
  await waitForReplySaved(page);
  await (await writingDetailAction(page, "Return to reading")).press("Enter");
  const parked = button(page, "Return to writing");
  await expect(editor).toBeHidden();
  await expect(parked).toBeFocused();
  await expect(parked).toHaveAccessibleDescription("Other author · Post 4301");
  const parkedField = await parked.boundingBox();
  await capture(page, info, "02-parked-post-4301.png");

  const beforeLeaving = fixture.requests.slice();
  await revealNavigation(page);
  await button(page, "Drafts").press("Enter");
  await expect(
    drafts(page).getByRole("button", {
      name: `Resume reply in ${soundtrackTitle}`,
      exact: true,
    }),
  ).toBeVisible();
  await expect(button(page, "Load forum drafts")).toBeVisible();
  await expect(editor).toBeHidden();
  expect(fixture.requests).toEqual(beforeLeaving);
  await capture(page, info, "03-personal-drafts-passive.png");

  await button(page, "Threads pane").press("Enter");
  await expect(results).toBeVisible();
  await expect(native).toHaveAttribute("href", `${boardURL}&tsdm-native=1`);
  const resume = boardDrafts(page).getByRole("button", {
    name: `Resume reply in ${soundtrackTitle}`,
    exact: true,
  });
  await expect(resume).toBeVisible();
  await resume.focus();
  const boardAction = await resume.boundingBox();
  await capture(page, info, "04-owning-board-resume.png");
  await resume.press("Enter");
  await expect(heading).toBeVisible();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(text);
  await expect(target).toHaveAttribute("href", targetHref);
  await expect(upload).toBeEnabled();
  const resumedThreadHref = `${threadURL("43")}&tsdm-native=1`;
  await expect(native).toHaveAttribute("href", resumedThreadHref);
  await capture(page, info, "05-resumed-addressed-reply.png");
  await revealWritingOptions(page);
  await expect(category).toHaveValue("3");
  await expect(signature).not.toBeChecked();
  expect(fixture.requests).toEqual(beforeLeaving);
  await info.attach("integrated-journey-observations.json", {
    contentType: "application/json",
    body: JSON.stringify(
      {
        viewport: page.viewportSize(),
        writing: {
          source: await editor.inputValue(),
          addressedPostHref: await target.getAttribute("href"),
          resumedThreadHref,
          category: await category.inputValue(),
          signature: await signature.isChecked(),
          attachment: file,
          uploadAvailable: await upload.isEnabled(),
        },
        bounds: {
          parkedField,
          boardAction,
          resumedEditor: await editor.boundingBox(),
        },
        counts: {
          replyFormsWhileReading: 0,
          addressedForms: 1,
          requestsDuringParkVisitAndResume:
            fixture.requests.length - beforeLeaving.length,
          publicationRequests: fixture.requests.filter(
            ({ method }) => method === "POST",
          ).length,
        },
      },
      null,
      2,
    ),
  });

  await (await writingDetailAction(page, "Return to reading")).press("Enter");
  await button(page, "Threads pane").press("Enter");
  await expect(results).toBeVisible();
  await thread.press("Enter");
  await expect(
    page.getByRole("article", { name: "Post 4301", exact: true }),
  ).toBeFocused();
  await expect(native).toHaveAttribute("href", nativeAddressedThread);
  await native.press("Enter");
  await expect(page).toHaveURL(nativeAddressedThread);
  await expect(
    page.getByRole("heading", { name: "Native Post 4301", exact: true }),
  ).toBeVisible();
  expect(nativeNavigations).toEqual([nativeAddressedThread.split("#")[0]]);
});
