import { createApp } from "vue";
import { createWorkspace } from "../../workspace";
import type {
  NavigationHost,
  NavigationRecord,
} from "../../workspace/navigation";
import { createForumClient } from "../../forum-client";
import { ownBrowserChrome } from "../../hosts/browser-chrome";
import styles from "../../styles.css?inline";
import previewStyles from "./preview.css?inline";
import ForumImPreview from "./ForumImPreview.vue";
import { boardURL, createFixture, forum, origin } from "./fixture";

if (import.meta.env.DEV) {
  const host = document.createElement("div");
  host.id = "tsdm-workspace";
  host.style.cssText = "position:fixed;inset:0;overflow:hidden";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = styles + previewStyles;
  const mount = document.createElement("div");
  const portal = document.createElement("div");
  shadow.append(style, mount, portal);
  document.body.append(host);
  ownBrowserChrome(host);

  let record: NavigationRecord | null = null;
  const notice = document.createElement("dialog");
  notice.className = "preview-handoff";
  const description = document.createElement("p");
  description.textContent = "This destination opens outside the local preview.";
  const address = document.createElement("code");
  const close = document.createElement("button");
  close.textContent = "Return to preview";
  close.addEventListener("click", () => notice.close());
  notice.setAttribute("aria-label", "Destination URL");
  notice.append(description, address, close);
  shadow.append(notice);
  function handoff(url: string) {
    address.textContent = url;
    notice.showModal();
  }
  const hostNavigation: NavigationHost = {
    entryKey: () => history.state?.previewEntry ?? null,
    recoveryProblem: () => null,
    resetRecovery() {
      record = null;
    },
    load: async () => record,
    save: async (value) => {
      record = JSON.parse(JSON.stringify(value));
      return true;
    },
    push: (key) => history.pushState({ previewEntry: key }, "", location.href),
    replace: (key) =>
      history.replaceState({ previewEntry: key }, "", location.href),
    back: () => history.back(),
    onPop: (fn) =>
      window.addEventListener("popstate", () => fn(hostNavigation.entryKey())),
    navigateDocument: handoff,
  };
  history.replaceState(null, "", location.href);
  const fixture = createFixture();
  const workspace = createWorkspace(
    createForumClient({ origin, transport: { request: fixture.request } }),
    forum,
    hostNavigation,
    { load: () => ({ available: true, value: null }), save: () => true },
  );
  // The layout consumes supported links first. Preview the exact handoff for
  // remaining links, including modified activation, without leaving the fixture.
  function previewHandoff(event: Event) {
    const link = event
      .composedPath()
      .find((node) => node instanceof HTMLAnchorElement);
    if (link instanceof HTMLAnchorElement && !event.defaultPrevented) {
      event.preventDefault();
      handoff(link.href);
    }
  }
  shadow.addEventListener("click", previewHandoff);
  shadow.addEventListener("auxclick", previewHandoff);
  createApp(ForumImPreview, {
    workspace,
    portal,
    operations: fixture.operations,
  }).mount(mount);
  await workspace.start();
  if (new URL(location.href).searchParams.get("start") !== "directory")
    await workspace.openThread(boardURL());
}
