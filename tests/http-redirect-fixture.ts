import { createServer as createHTTP, type Server } from "node:http";
import { createServer as createHTTPS } from "node:https";
import { connect, type Socket } from "node:net";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

type Exchange = { url: string; method: string; body: string };
type LedgerEntry = Exchange & {
  destination: string;
  status: number;
  location: string | null;
};

async function listen(server: Server): Promise<number> {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Missing fixture address");
  return address.port;
}

/** All HTTP, including browser-followed 302 hops, terminates on this local fixture.
 * No application collaborators, Storage methods or browser redirect results are replaced.
 */
export async function withRedirectFixture(
  browser: Browser,
  fixture: {
    origin: string;
    redirect: string | ((url: URL) => string);
    document: (url: URL) => string;
    documents: readonly string[];
    fetches: readonly string[];
    expectedRefusals?: readonly Exchange[];
    readHeaders?: Record<string, string>;
    readRedirect?: (url: URL) => string | null;
    search?: {
      resultURL: string;
      submission: { url: string; body: string };
      formUID?: number;
      requests: Exchange[];
    };
  },
  run: (page: Page, reads: string[], redirects: string[]) => Promise<void>,
) {
  const directory = mkdtempSync(join(tmpdir(), "tsdm-http-fixture-"));
  const key = join(directory, "key.pem"),
    cert = join(directory, "cert.pem");
  execFileSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-keyout",
      key,
      "-out",
      cert,
      "-days",
      "1",
      "-subj",
      "/CN=fixture.invalid",
    ],
    { stdio: "ignore" },
  );
  const built = readFileSync("dist/tsdm-ui.user.js", "utf8");
  const reads: string[] = [],
    redirects: string[] = [];
  const ledger: LedgerEntry[] = [];
  const documents = new Set(
    fixture.documents.map((href) => href.split("#")[0]),
  );
  const fetches = new Set(fixture.fetches);
  const script = `${fixture.origin}/__workspace-fixture.js`;
  const sockets = new Set<Socket>();
  const track = (socket: Socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    socket.on("error", () => socket.destroy());
  };
  const server = createHTTPS(
    { key: readFileSync(key), cert: readFileSync(cert) },
    async (request, response) => {
      const rawTarget = request.url ?? "";
      const href = `https://${request.headers.host}${rawTarget}`;
      const method = request.method ?? "";
      const destination = request.headers["sec-fetch-dest"] ?? "";
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(chunk);
      const body = Buffer.concat(chunks).toString();
      const url = URL.parse(href);
      const entry: LedgerEntry = {
        url: href,
        method,
        destination,
        body,
        status: 404,
        location: null,
      };
      ledger.push(entry);
      const allowedGet =
        method === "GET" &&
        !body &&
        ((destination === "script" && href === script) ||
          (destination === "document" && documents.has(href)) ||
          (destination === "empty" &&
            (fetches.has(href) || href === fixture.search?.resultURL)));
      const allowedPost =
        method === "POST" &&
        destination === "empty" &&
        href === fixture.search?.submission.url &&
        body === fixture.search.submission.body;
      if (
        !url ||
        url.origin !== fixture.origin ||
        !rawTarget.startsWith("/") ||
        (!allowedGet && !allowedPost)
      ) {
        response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
        response.end(
          '<!doctype html><title>Unapproved fixture request</title><link rel="icon" href="data:,"><p>Unapproved fixture request</p>',
        );
        return;
      }
      entry.status = 200;
      const redirect = (location: string) => {
        entry.status = 302;
        entry.location = location;
        response.writeHead(302, { location });
        response.end();
      };
      if (destination === "script") {
        response.writeHead(200, {
          "content-type": "text/javascript; charset=utf-8",
        });
        response.end(built);
        return;
      }
      if (fixture.search && url.pathname === "/search.php") {
        fixture.search.requests.push({ url: href, method, body });
        if (allowedPost) return redirect(fixture.search.resultURL);
        if (url.searchParams.has("searchid") && destination === "empty") {
          response.writeHead(200, {
            "content-type": "text/html; charset=utf-8",
          });
          response.end(fixture.document(url));
          return;
        }
      }
      if (url.searchParams.get("mod") === "redirect") {
        redirects.push(destination === "empty" ? "fetch" : "document");
        return redirect(
          typeof fixture.redirect === "function"
            ? fixture.redirect(url)
            : fixture.redirect,
        );
      }
      if (url.searchParams.get("tsdmapp") === "json") {
        reads.push(url.href);
        const target = fixture.readRedirect?.(url);
        if (target) return redirect(target);
        response.writeHead(200, {
          "content-type": "application/json",
          ...fixture.readHeaders,
        });
        response.end(
          JSON.stringify({
            ...(url.pathname === "/search.php" &&
            fixture.search?.formUID !== undefined
              ? { uid: fixture.search.formUID }
              : {}),
            document: fixture.document(url),
          }),
        );
        return;
      }
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(
        `<html><head><link rel="icon" href="data:,"></head><body>Native fixture<script src="${script}"></script></body></html>`,
      );
    },
  );
  server.on("connection", track);
  const proxy = createHTTP((_request, response) => {
    response.writeHead(404);
    response.end();
  });
  proxy.on("connection", track);
  const port = await listen(server);
  proxy.on("connect", (_request, socket, head) => {
    const upstream = connect(port, "127.0.0.1", () => {
      socket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
      if (head.length) upstream.write(head);
      socket.pipe(upstream);
      upstream.pipe(socket);
    });
    track(upstream);
    socket.on("close", () => upstream.destroy());
    upstream.on("close", () => socket.destroy());
  });
  const proxyPort = await listen(proxy);
  const context = await browser.newContext({
    // Override the routed suite default; all network still ends at the local proxy.
    offline: false,
    proxy: { server: `http://127.0.0.1:${proxyPort}`, bypass: "<-loopback>" },
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 900 },
  });
  try {
    test.info().annotations.push({
      type: "browser-version",
      description: browser.version(),
    });
    await run(await context.newPage(), reads, redirects);
  } finally {
    await context.close();
    for (const socket of sockets) socket.destroy();
    await Promise.all([
      new Promise<void>((resolve) => server.close(() => resolve())),
      new Promise<void>((resolve) => proxy.close(() => resolve())),
    ]);
    rmSync(directory, { recursive: true, force: true });
    await test.info().attach("loopback-http-ledger.json", {
      body: JSON.stringify({
        documents: [...documents],
        fetches: [...fetches],
        script,
        search: fixture.search && {
          submission: fixture.search.submission,
          resultURL: fixture.search.resultURL,
        },
        expectedRefusals: fixture.expectedRefusals ?? [],
        ledger,
      }),
      contentType: "application/json",
    });
  }
  expect(
    ledger
      .filter(({ status }) => status === 404)
      .map(({ url, method, body }) => ({ url, method, body })),
    "unapproved loopback exchanges",
  ).toEqual(fixture.expectedRefusals ?? []);
}
