<script setup lang="ts">
import { computed, ref, type DeepReadonly } from "vue";
import {
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuContent,
  DropdownMenuItem,
} from "reka-ui";
import type { Workspace } from "../workspace";
import type { Post } from "../forum-client";
import { strings, insert } from "../layouts/strings";
import ReportDialog from "./ReportDialog.vue";
import RatingDialog from "./RatingDialog.vue";
import WorkspaceIcon from "./WorkspaceIcon.vue";
const props = defineProps<{
  workspace: Workspace;
  portal: HTMLElement;
  post: DeepReadonly<Post>;
  threadId: string;
  boardId: string | null;
}>();
const emit = defineEmits<{ focusReply: [] }>();
const text = computed(() =>
  strings(props.workspace.preferences.state.value.language),
);
const label = computed(() => insert(text.value.postActions, props.post.id));
const filter = computed(() => {
  const reading = props.workspace.threadHistory.state.value.result;
  if (!reading || props.post.authorId === null) return;
  return props.workspace.threadHistory
    .filtersFor(props.post.id)
    .find((candidate) => {
      const url = new URL(candidate.url);
      return (
        url.origin === new URL(reading.thread.url).origin &&
        url.searchParams.get("tid") === props.threadId &&
        url.searchParams.get("authorid") === props.post.authorId &&
        new Set(
          reading.thread.posts
            .filter((post) => post.authorId === props.post.authorId)
            .map((post) => post.author),
        ).size === 1
      );
    });
});
const open = ref(false);
const trigger = ref<InstanceType<typeof DropdownMenuTrigger> | null>(null);
const boundary = ref<HTMLElement | null>(null);
const outside = ref(false);
let choseReply = false;
function gestureTarget(event: MouseEvent) {
  const target = event.target;
  if (
    event.defaultPrevented ||
    !(target instanceof Element) ||
    target.closest(
      'a, button, input, textarea, select, summary, [role="button"], [contenteditable], [tabindex="0"], img, video, audio, iframe',
    )
  )
    return null;
  return target;
}
function hitsRange(event: MouseEvent, range: Range) {
  return Array.from(range.getClientRects()).some(
    (rect) =>
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom,
  );
}
function onSelection(event: MouseEvent, target: Element) {
  const selection = window.getSelection();
  if (!selection?.toString()) return false;
  const root = target.getRootNode();
  const selected = selection.getComposedRanges?.({
    shadowRoots: root instanceof ShadowRoot ? [root] : [],
  })[0];
  if (!selected)
    return (
      selection.rangeCount > 0 && hitsRange(event, selection.getRangeAt(0))
    );
  const range = document.createRange();
  range.setStart(selected.startContainer, selected.startOffset);
  range.setEnd(selected.endContainer, selected.endOffset);
  return hitsRange(event, range);
}
function openMenu(event: MouseEvent) {
  const target = gestureTarget(event);
  if (!target || onSelection(event, target)) return;
  event.preventDefault();
  open.value = true;
}
function report() {
  const reading = props.workspace.state.value.reading;
  if (
    !props.post.reportURL ||
    reading?.account.kind !== "member" ||
    !props.boardId
  )
    return;
  void props.workspace.openReport({
    url: props.post.reportURL,
    threadURL:
      props.workspace.threadHistory.sourceFor(props.post.id) ??
      reading.thread.url,
    threadId: props.threadId,
    postId: props.post.id,
    boardId: props.boardId,
    author: props.post.author,
    accountId: reading.account.id,
  });
}
function rate() {
  const reading = props.workspace.state.value.reading;
  if (!props.post.rateURL || reading?.account.kind !== "member") return;
  void props.workspace.openRating({
    url: props.post.rateURL,
    threadURL:
      props.workspace.threadHistory.sourceFor(props.post.id) ??
      reading.thread.url,
    threadId: props.threadId,
    postId: props.post.id,
    author: props.post.author,
    accountId: reading.account.id,
  });
}
function ownsVisibleReply() {
  const { visible, preparing, context } = props.workspace.writing.state.value;
  return (
    visible &&
    !preparing &&
    context?.replyTarget?.threadId === props.threadId &&
    context.replyTarget.postId === props.post.id
  );
}
async function reply() {
  if (!props.boardId) return;
  const entry = props.workspace.state.value.key;
  await props.workspace.writing.prepareReply(props.boardId, {
    threadId: props.threadId,
    postId: props.post.id,
    author: props.post.author,
    authorId: props.post.authorId,
  });
  if (props.workspace.state.value.key === entry && ownsVisibleReply())
    emit("focusReply");
}
function selectReply() {
  choseReply = true;
  void reply();
}
function closeMenu(event: Event) {
  event.preventDefault();
  if (!outside.value) {
    if (choseReply && ownsVisibleReply()) emit("focusReply");
    else trigger.value?.$el.focus({ preventScroll: true });
  }
  choseReply = false;
  outside.value = false;
}
function emptyDoubleClick(event: MouseEvent) {
  const target = gestureTarget(event);
  if (!target || event.button !== 0 || !props.boardId) return;
  // Element bounds include trailing whitespace. Inspect actual rendered text
  // rectangles so browser word selection keeps priority, including nested markup.
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(node);
    if (hitsRange(event, range)) return;
  }
  event.preventDefault();
  void reply();
}
defineExpose({ openMenu, emptyDoubleClick });
</script>
<template>
  <DropdownMenuRoot v-model:open="open" :modal="false">
    <DropdownMenuTrigger
      ref="trigger"
      class="post-menu-trigger icon-button"
      :aria-label="label"
      :title="label"
      ><WorkspaceIcon name="more"
    /></DropdownMenuTrigger>
    <DropdownMenuPortal :to="portal">
      <div ref="boundary" class="safe-viewport-boundary" aria-hidden="true" />
      <DropdownMenuContent
        class="thread-options-menu post-options-menu"
        :aria-label="label"
        align="end"
        :side-offset="4"
        :collision-boundary="boundary"
        :collision-padding="12"
        @keydown.esc.stop="open = false"
        @interact-outside="outside = true"
        @close-auto-focus="closeMenu"
      >
        <DropdownMenuItem as-child :disabled="!boardId" @select="selectReply"
          ><button>{{ text.postReply }}</button></DropdownMenuItem
        >
        <DropdownMenuItem v-if="filter" as-child
          ><a :href="filter.url">{{ text.onlyPostAuthor }}</a></DropdownMenuItem
        >
        <DropdownMenuItem v-else disabled
          >{{ text.onlyPostAuthor }} ·
          {{ text.postFilterUnavailable }}</DropdownMenuItem
        >
        <DropdownMenuItem
          v-if="
            post.rateURL &&
            workspace.state.value.reading?.account.kind === 'member'
          "
          @select="rate"
          >{{ text.postRate }}</DropdownMenuItem
        >
        <DropdownMenuItem v-else disabled
          >{{ text.postRate }} ·
          {{ text.postActionUnavailable }}</DropdownMenuItem
        >
        <DropdownMenuItem
          v-if="
            post.reportURL &&
            boardId &&
            workspace.state.value.reading?.account.kind === 'member'
          "
          @select="report"
          >{{ text.postReport }}</DropdownMenuItem
        >
        <DropdownMenuItem v-else disabled
          >{{ text.postReport }} ·
          {{ text.postReportUnverified }}</DropdownMenuItem
        >
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
  <ReportDialog
    :workspace="workspace"
    :portal="portal"
    :post-id="post.id"
    @close-auto-focus="
      (event) => {
        event.preventDefault();
        trigger?.$el.focus({ preventScroll: true });
      }
    "
  />
  <RatingDialog
    :workspace="workspace"
    :portal="portal"
    :post-id="post.id"
    @close-auto-focus="
      (event) => {
        event.preventDefault();
        trigger?.$el.focus({ preventScroll: true });
      }
    "
  />
</template>
