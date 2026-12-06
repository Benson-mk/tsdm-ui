import { expect, test } from "@playwright/test";
import { withRedirectFixture } from "../http-redirect-fixture";

const origin = "https://www.tsdm39.com";
const thread = `${origin}/forum.php?mod=viewthread&tid=42`;
const unexpectedRead = `${thread}&tsdmapp=json&unapproved=1`;
const unexpectedRedirect = `${origin}/forum.php?mod=redirect&goto=lastpost&tid=999`;
const search = `${origin}/search.php?mod=forum`;
const unknownDocumentURL = `${origin}/unapproved`;
const probes = [
  { url: unexpectedRead, method: "GET", body: "" },
  {
    url: `${origin}/__workspace-fixture.js?unapproved=1`,
    method: "GET",
    body: "",
  },
  { url: thread, method: "PATCH", body: "unexpected" },
  { url: `${search}&unapproved=1`, method: "POST", body: "wrong=body" },
  { url: search, method: "POST", body: "wrong=body" },
];

test("FIXTURE134.refuse: the real browser cannot use unapproved loopback targets or methods", async ({
  browser,
}, info) => {
  await withRedirectFixture(
    browser,
    {
      origin,
      redirect: thread,
      documents: [thread],
      fetches: [`${thread}&tsdmapp=json`],
      expectedRefusals: [
        ...probes,
        { url: unknownDocumentURL, method: "GET", body: "" },
        { url: unexpectedRedirect, method: "GET", body: "" },
      ],
      document: () =>
        '<div id="postlist"><h1 id="thread_subject">Boundary fixture thread</h1><div id="post_101"><div class="authi">Reader Seven</div><div class="pcb"><p>Complete boundary test post.</p></div></div></div>',
      search: {
        resultURL: `${origin}/search.php?mod=forum&searchid=1`,
        submission: { url: search, body: "keywords=autumn" },
        requests: [],
      },
    },
    async (page, reads, redirects) => {
      expect((await page.goto(thread))?.status()).toBe(200);
      const heading = page.getByRole("heading", {
        name: "Boundary fixture thread",
        exact: true,
      });
      await expect(heading).toBeVisible();
      const before = [...reads];
      const exchanges = await page.evaluate(async (probes) => {
        const exchanges = [];
        for (const { url, method, body } of probes) {
          const response = await fetch(url, {
            method,
            body: body || null,
            redirect: "manual",
          });
          exchanges.push({
            url,
            method,
            body,
            status: response.status,
            type: response.type,
          });
        }
        return exchanges;
      }, probes);
      const other = await page.context().newPage();
      const unknownDocument = await other.goto(unknownDocumentURL);
      const unknownRedirect = await other.goto(unexpectedRedirect);
      await other.close();
      await expect(heading).toBeVisible();
      await info.attach("loopback-denial-observations.json", {
        body: JSON.stringify({
          exchanges,
          unknownDocument: unknownDocument?.status(),
          unknownRedirect: unknownRedirect?.status(),
          before,
          reads,
          redirects,
        }),
        contentType: "application/json",
      });
      await info.attach("loopback-retained-thread.png", {
        body: await page.screenshot(),
        contentType: "image/png",
      });
      await info.attach("loopback-retained-heading.txt", {
        body: await heading.ariaSnapshot(),
        contentType: "text/plain",
      });
      expect(exchanges.map(({ status }) => status)).toEqual(
        probes.map(() => 404),
      );
      expect(unknownDocument?.status()).toBe(404);
      expect(unknownRedirect?.status()).toBe(404);
      expect(reads).toEqual(before);
      expect(redirects).toEqual([]);
    },
  );
});
