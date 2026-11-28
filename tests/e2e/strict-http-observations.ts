import { expect, type Request, type TestInfo } from "@playwright/test";

type Exchange = {
  url: string;
  kind: string;
  method: string;
  body: string | null;
};

export const get = (url: string, kind = "fetch"): Exchange => ({
  url,
  kind,
  method: "GET",
  body: null,
});

export function observeStrictHTTP(allowlist: readonly Exchange[]) {
  const ledger: (Exchange & { allowed: boolean })[] = [];
  return {
    authorize(request: Request) {
      const exchange = {
        url: request.url(),
        kind: request.resourceType(),
        method: request.method(),
        body: request.postData(),
      };
      const allowed = allowlist.some(
        ({ url, kind, method, body }) =>
          url === exchange.url &&
          kind === exchange.kind &&
          method === exchange.method &&
          body === exchange.body,
      );
      ledger.push({ ...exchange, allowed });
      return allowed;
    },
    async verify(info: TestInfo) {
      await info.attach("strict-http-ledger.json", {
        body: JSON.stringify({ allowlist, ledger }),
        contentType: "application/json",
      });
      expect(ledger.filter(({ allowed }) => !allowed)).toEqual([]);
    },
  };
}
