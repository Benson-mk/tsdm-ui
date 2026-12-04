import type { ForumTransport, HostResponse } from "../../forum-client";

// Authored forum documents for comparing the same tasks on each layout.
export const origin = "https://www.tsdm39.com";
export const forum = `${origin}/forum.php`;
export const boardURL = (id = "5") => `${forum}?mod=forumdisplay&fid=${id}`;
const threadURL = (id: string) => `${forum}?mod=viewthread&tid=${id}`;
const memberURL = (id: string) => `${origin}/home.php?mod=space&uid=${id}`;
const messagesURL = `${origin}/home.php?mod=space&do=pm`;
const peerURL = (id: string) => `${messagesURL}&subop=view&touid=${id}`;
const noticesURL = `${origin}/home.php?mod=space&do=notice`;
const searchURL = `${origin}/search.php?mod=forum`;
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const account = `<div id="um"><strong><a href="${memberURL("7")}">Hana</a></strong><a id="myprompt" href="${noticesURL}">提醒(2)</a></div>`;
const boards = [
  {
    id: "5",
    group: "Music",
    title: "Soundtrack listening club",
    description: "Listen together and compare notes on anime scores.",
  },
  {
    id: "6",
    group: "Creative",
    title: "Cover art studio",
    description: "Share artwork, lettering and works in progress.",
  },
  {
    id: "8",
    group: "Community",
    title: "Community desk",
    description: "Plan listening sessions and welcome new members.",
  },
] as const;
const peers = [
  {
    id: "9",
    name: "Mika",
    preview:
      "I found the piano version. Want to compare the last eight bars before the listening session?",
  },
  {
    id: "10",
    name: "Ren",
    preview:
      "The notes from Saturday are ready. I included both recordings and the timestamp you asked about.",
  },
  {
    id: "11",
    name: "Yui",
    preview:
      "Can we move the cover credit above the track list? The lettering is getting lost at phone size.",
  },
  { id: "12", name: "Sora", preview: "I can host the next session." },
];
const subjects = [
  [
    "Where to start with film scores",
    "Which opening theme still stops you in your tracks?",
    "久石讓的弦樂編排 · Listening to the quiet parts",
    "A field guide to leitmotifs",
    "Piano or strings for the final scene?",
    "Headphones for the Saturday session",
    "The rhythm underneath the credits",
    "Ten minutes with a single cello",
    "An overlooked B-side",
    "Listening notes from Kyoto",
    "Transcribing the bridge by ear",
    "Pick a score for next week",
  ],
  [
    "Cover art reference shelf",
    "Choosing a typeface for handwritten lyrics",
    "色彩筆記 · Warm paper and purple ink",
    "Share your rough pencil studies",
    "Album sleeves at thumbnail size",
  ],
  [
    "Community welcome thread",
    "December listening calendar",
    "Meet the new listening group",
    "Help choose the next Saturday session",
  ],
];
const catalog = boards.flatMap((board, group) =>
  subjects[group]!.map((title, index) => ({
    id: String([42, 62, 72][group]! + index),
    board,
    title,
    index,
    latest: peers[(index + group) % peers.length]!,
  })),
);
type Topic = (typeof catalog)[number];
const draft = { ...catalog[1]!, id: "82", title: "Winter broadcast set list" };
const directory = boards
  .map(
    (board, index) =>
      `<section class="bm"><div class="bm_h">${board.group}</div><div id="category_${index + 1}"><table><tr><td><h2><a href="${boardURL(board.id)}">${board.title}</a></h2><p>${board.description}</p></td></tr></table></div></section>`,
  )
  .join("");
const targets = (topic: Topic, floor: number) =>
  `${threadURL(topic.id)}&page=1#pid${topic.id}0${floor}`;
function boardDocument(url: URL) {
  const board = boards.find((item) => item.id === url.searchParams.get("fid"));
  if (!board) return;
  const base = boardURL(board.id);
  const rows = catalog.filter(
    (topic) =>
      topic.board === board &&
      (!url.searchParams.has("typeid") || topic.index % 2 === 1),
  );
  return `<div id="ct"><h1><a href="${base}">${board.title}</a><span class="xs1 xw0 i">今日: <strong>6</strong></span></h1></div>
    <div id="thread_types"><a href="${base}&filter=typeid&typeid=3">Listening notes</a></div>
    <div id="filter_orderby_menu"><a href="${base}&filter=heat&orderby=heats">热门</a></div>
    <table id="threadlisttableid">${rows.map((topic) => `<tbody id="${topic.index === 0 ? "stick" : "normal"}thread_${topic.id}"><tr><th><a class="xst" href="${threadURL(topic.id)}">${topic.title}</a></th><td class="by"><cite>Hana</cite><em>2026-12-01</em></td><td class="num"><a>2</a><em>${85 + topic.index * 9}</em></td><td class="by"><cite>${topic.latest.name}</cite><em><a href="${targets(topic, 3)}">2026-12-04 09:${String(59 - topic.index * 3).padStart(2, "0")}</a></em></td></tr></tbody>`).join("")}</table>`;
}
const openings = [
  "I keep coming back to the moment when the melody drops out and the room tone takes over. The recording leaves enough space to hear the bow touch the string.",
  "I played the opening twice this morning. There is a tiny pause before the first chord that makes the whole scene feel different. Which recording do you keep coming back to?",
  "前奏中鋼琴和弦樂之間的留白很有意思。第一次聽時我一直注意旋律，第二次才注意到中提琴的回答。大家有沒有推薦的現場版本？",
];
function threadDocument(topic: Topic, only: string | null) {
  const post = (floor: number, author: string, member: string, body: string) =>
    only && only !== member
      ? ""
      : `<div id="post_${topic.id}0${floor}"><div class="authi"><a href="${memberURL(member)}">${author}</a><em>2026-12-04 09:${floor}0</em></div><a id="postnum${topic.id}0${floor}" href="${targets(topic, floor)}"><em>${floor}</em>#</a><div class="pcb"><div id="postmessage_${topic.id}0${floor}">${body}</div></div><div class="po"><a href="${threadURL(topic.id)}&authorid=${member}">只看该作者</a></div></div>`;
  const draftMarker = topic === draft ? `<span class="xg1">(草稿)</span>` : "";
  const draftAction =
    topic === draft
      ? `<div class="po"><div class="pob"><a class="psave" href="forum.php?mod=misc&action=pubsave&tid=82">Publish</a></div></div>`
      : "";
  return `<div id="pt"><a href="${boardURL(topic.board.id)}">${topic.board.title}</a></div><div id="postlist"><h1><span id="thread_subject">${topic.title}</span>${draftMarker}</h1>${post(1, "Hana", "7", `<p>${openings[topic.index % openings.length]}</p>${draftAction}`)}${topic === draft ? "" : post(2, "Mika", "9", "<blockquote>The pause before the first chord.</blockquote><p>Yes! Try the solo piano take. Without the strings you can hear exactly where the pedal lifts.</p>") + post(3, topic.latest.name, topic.latest.id, "<p>I’ll bring both recordings to Saturday’s session. We can listen once without the picture and compare our notes.</p>")}</div>`;
}
function writingForm(url: URL) {
  const q = url.searchParams;
  const action = q.get("action");
  const topic =
    q.get("tid") === draft.id
      ? draft
      : catalog.find((item) => item.id === q.get("tid"));
  const board = topic?.board.id ?? q.get("fid");
  if (!board || !["reply", "edit", "newthread"].includes(action ?? "")) return;
  const submit =
    action === "newthread"
      ? "topicsubmit"
      : action === "edit"
        ? "editsubmit"
        : "replysubmit";
  const target = q.get("reppost") ?? q.get("reppid");
  const destination = `forum.php?mod=post&action=${action}&fid=${board}${topic ? `&tid=${topic.id}` : ""}${action === "edit" ? `&pid=${q.get("pid")}` : ""}&${submit}=yes`;
  const category =
    action === "newthread" ||
    (action === "edit" && topic && q.get("pid") === `${topic.id}01`)
      ? '<select name="typeid"><option value="3">Listening notes</option><option value="4">Discussion</option></select>'
      : "";
  return `<form id="postform" method="post" action="${destination}"><input type="hidden" name="formhash" value="SYNTHETIC"><input type="hidden" name="posttime" value="1796346000"><input type="hidden" name="wysiwyg" value="0">${target ? `<input type="hidden" name="reppid" value="${target}"><input type="hidden" name="reppost" value="${target}"><input type="hidden" name="noticeauthor" value="SYNTHETIC"><input type="hidden" name="noticeauthormsg" value="Addressed reply"><input type="hidden" name="noticetrimstr" value="">` : ""}<input name="subject" value="${action === "edit" ? topic?.title : ""}"><textarea name="message">${action === "edit" ? "Listening notes for Saturday." : ""}</textarea>${category}<label><input type="checkbox" name="usesig" value="1" checked>Signature</label><input type="hidden" name="save" id="postsave" value=""><button type="submit" name="${submit}" value="yes">Continue</button><button type="button" onclick="$('postsave').value=1;$('postsubmit').click();">Save draft</button></form>`;
}
const peerList = `<div id="ct"><ul class="tb"><li class="a"><a href="${messagesURL}&filter=privatepm">私人消息</a></li></ul><div class="pml">${peers.map((peer, index) => `<dl id="pmlist_${81 + index}"><dd class="avt"><a href="${memberURL(peer.id)}">Avatar</a></dd><dd class="pm_c"><a class="xw1" href="${memberURL(peer.id)}">${peer.name}</a><br>${peer.preview}<br><span class="xg1"><span title="2026-12-04 09:30">today</span></span><a id="pmlist_${81 + index}_a" href="${peerURL(peer.id)}#last">回复</a></dd></dl>`).join("")}</div></div>`;
function privateDocument(id: string) {
  const peer = peers.find((item) => item.id === id);
  if (!peer) return;
  const rows = [
    peer.preview,
    "Thanks, I’ll look before Saturday.",
    "Great, see you then.",
  ].map(
    (body, index) =>
      `<dl id="pmlist_${101 + index}"><dd class="avt"><a href="${memberURL(index === 1 ? "7" : id)}">Avatar</a></dd><dd class="ptm">${index === 1 ? '<span class="xi2 xw1">You</span>' : `<a class="xw1" href="${memberURL(id)}">${peer.name}</a>`}<br>${body}<br><span class="xg1"><span title="2026-12-04 09:30">today</span></span></dd></dl>`,
  );
  return `<div id="ct"><div class="tbmu pml"><span id="membernum">3</span> 条与 <a href="${memberURL(id)}">${peer.name}</a> 的交谈记录</div><div id="pm_ul" class="pml">${rows.join("")}</div><form id="pmform" method="post" action="home.php?mod=spacecp&ac=pm&op=send&pmid=101&daterange=0&handlekey=pmsend&pmsubmit=yes"><textarea name="message"></textarea><button type="submit" name="pmsubmit" value="true">Send native</button><input type="hidden" name="formhash" value="SYNTHETIC"><input type="hidden" name="topmuid" value="${id}"></form></div>`;
}
const searchForm = `<form class="searchform" method="post" action="search.php?mod=forum"><input type="hidden" name="formhash" value="SYNTHETIC"><input type="hidden" name="seltableid" value="0"><input type="hidden" name="searchsubmit" value="yes"><table>
  <tr><th>Keywords</th><td><input type="text" name="srchtxt" maxlength="40"></td></tr><tr><th>Author</th><td><input type="text" name="srchuname" maxlength="40"></td></tr>
  <tr><th>Time range</th><td><select name="srchfrom"><option value="0">Any time</option><option value="604800">One week</option></select></td></tr>
  <tr><th>Order</th><td><select name="orderby"><option value="lastpost">Last reply</option><option value="views">Views</option></select></td></tr>
  <tr><th>Direction</th><td><label><input type="radio" name="ascdesc" value="asc">Ascending</label><label><input type="radio" name="ascdesc" value="desc" checked>Descending</label></td></tr>
  <tr><th>Boards</th><td><select name="srchfid[]" multiple><option value="all" selected>All boards</option>${boards.map((board) => `<option value="${board.id}">${board.title}</option>`).join("")}</select></td></tr></table><p class="search-restrictions">Search may use forum credits and is subject to frequency limits.</p><button type="submit">Search</button></form>`;
function searchResults(criteria: URLSearchParams) {
  const query = criteria.get("srchtxt")?.trim().toLowerCase() ?? "";
  const author = criteria.get("srchuname")?.trim().toLowerCase() ?? "";
  const scope = criteria.getAll("srchfid[]");
  const rows = catalog.filter(
    (topic) =>
      topic.title.toLowerCase().includes(query) &&
      "hana".includes(author) &&
      (!scope.length ||
        scope.includes("all") ||
        scope.includes(topic.board.id)),
  );
  const rank = (topic: Topic) =>
    criteria.get("orderby") === "views" ? topic.index : -topic.index;
  rows.sort(
    (a, b) =>
      (rank(a) - rank(b)) * (criteria.get("ascdesc") === "asc" ? 1 : -1),
  );
  return `<div class="sttl"><h2><em>找到 “${escape(query)}” 相关内容 ${rows.length} 个</em></h2><a href="${searchURL}&adv=yes&searchid=581">Advanced search</a></div><div id="threadlist" class="slst"><ul>${rows.map((topic) => `<li class="pbw"><h3 class="xs3"><a href="${targets(topic, 1)}">${topic.title}</a></h3><p class="xg1">2 replies</p><p>${openings[topic.index % openings.length]}</p><p><span>2026-12-04</span><span><a href="${memberURL("7")}">Hana</a></span><span><a href="${boardURL(topic.board.id)}">${topic.board.title}</a></span></p></li>`).join("")}</ul></div>`;
}
const notices = `<div id="ct"><div class="mn"><div class="nts">${[catalog[1]!, catalog[2]!].map((topic, i) => `<dl notice="${i + 21}" id="notice_${i + 21}"><dt><span title="2026-12-04 09:30">today</span></dt><dd class="ntc_body"><p>${topic.latest.name} replied to your listening notes.</p><a href="${targets(topic, 3)}">${topic.title}</a></dd></dl>`).join("")}</div></div><div class="appl"><div class="tbn"><ul><li class="a"><a href="${noticesURL}">All notices</a></li></ul></div></div></div>`;
function favorites(kind: string | null) {
  const items =
    kind === "forum"
      ? boards.slice(0, 2).map((board) => ({
          id: board.id,
          title: board.title,
          url: boardURL(board.id),
        }))
      : catalog
          .slice(1, 4)
          .map((topic) => ({ ...topic, url: threadURL(topic.id) }));
  return `<div id="ct"><form id="delform"><ul id="favorite_ul">${items.map((item, i) => `<li id="fav_${905 + i}"><input type="checkbox" name="favorite[]" value="${905 + i}" vid="${item.id}"><a href="${item.url}">${item.title}</a><span class="xg1">2026-12-01</span></li>`).join("")}</ul></form></div>`;
}
const drafts = `<a class="a" href="home.php?mod=space&do=thread&view=me&type=thread&filter=save">草稿箱</a><div class="tl"><form id="delform"><table><tbody><tr><th><a href="${threadURL(draft.id)}">${draft.title}</a></th><td><a href="${boardURL()}">${boards[0].title}</a></td></tr></tbody></table></form></div>`;

export type Operation = { method: string; path: string; outcome: string };
export function createFixture() {
  const operations: Operation[] = [];
  let lastSearch = new URLSearchParams();
  const request: ForumTransport["request"] = async (
    href,
    options,
  ): Promise<HostResponse> => {
    const url = new URL(href);
    const q = url.searchParams;
    const method = options?.method ?? "GET";
    let html: string | undefined;
    let resultURL = href;
    if (
      url.origin === origin &&
      url.pathname === "/search.php" &&
      q.get("mod") === "forum"
    ) {
      if (method === "POST") {
        lastSearch = new URLSearchParams(options?.body);
        resultURL = `${searchURL}&searchid=581&searchsubmit=yes&kw=${encodeURIComponent(lastSearch.get("srchtxt") ?? "")}`;
      }
      html =
        method === "POST" || q.has("searchid")
          ? searchResults(lastSearch)
          : searchForm;
    } else if (url.origin === origin && method === "GET") {
      if (url.pathname === "/forum.php") {
        if (!q.has("mod") || q.get("mod") === "index") html = directory;
        if (q.get("mod") === "forumdisplay") html = boardDocument(url);
        if (q.get("mod") === "viewthread") {
          const topic =
            q.get("tid") === draft.id
              ? draft
              : catalog.find((item) => item.id === q.get("tid"));
          if (topic) html = threadDocument(topic, q.get("authorid"));
        }
        if (q.get("mod") === "post") html = writingForm(url);
      } else if (url.pathname === "/home.php" && q.get("mod") === "space") {
        if (q.get("do") === "pm")
          html =
            q.get("subop") === "view"
              ? privateDocument(q.get("touid") ?? "")
              : peerList;
        if (q.get("do") === "notice") html = notices;
        if (q.get("do") === "favorite") html = favorites(q.get("type"));
        if (q.get("do") === "thread" && q.get("filter") === "save")
          html = drafts;
      }
    }
    operations.push({
      method,
      path: url.pathname + url.search,
      outcome: html === undefined ? "unavailable" : "fixture",
    });
    return html === undefined
      ? {
          url: href,
          status: 403,
          contentType: "text/plain",
          body: "This operation is unavailable in the local preview.",
        }
      : {
          url: resultURL,
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ uid: 7, document: account + html }),
        };
  };
  return { request, operations };
}
