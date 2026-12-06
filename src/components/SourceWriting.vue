<script setup lang="ts">
import ReplyConflict from "./ReplyConflict.vue";
import ReplyToolbarPopover from "./ReplyToolbarPopover.vue";
import {
  ToolbarButton,
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuContent,
  DropdownMenuItem,
} from "reka-ui";
import { privateWritingText } from "./private-writing-text";
import PrivateAttemptHistory from "./PrivateAttemptHistory.vue";
import { computed, ref, watch, nextTick, type DeepReadonly } from "vue";
import { attachmentText, attachmentFieldLabel } from "./attachment-text";
import PrivateWritingContent from "./PrivateWritingContent.vue";
import PostEditor from "./PostEditor.vue";
import InertSourcePreview from "./InertSourcePreview.vue";
import { editorText } from "./editor-strings";
import WorkspaceIcon from "./WorkspaceIcon.vue";
import WritingDestination from "./WritingDestination.vue";
import { addressedPostURL } from "./writing-target";
import PreparedPublication from "./PreparedPublication.vue";
import { reviewText } from "./review-text";
import { validationText } from "./validation-text";
import type { Workspace } from "../workspace";
import { strings, insert, description } from "../layouts/strings";
import type { ContentNode, WritingOption } from "../forum-client";
import type { CategoryRole } from "../layouts/board-groups";
const props = defineProps<{
  workspace: Workspace;
  expanded: boolean;
  publicCanvas?: boolean;
  privateDock?: string | undefined;
  elsewhere?: boolean;
  category?: CategoryRole;
  portal: HTMLElement;
}>();
const emit = defineEmits<{
  resize: [expanded: boolean];
  park: [];
  parkCanvas: [];
  parkPrivate: [];
}>();
const fullEditor = computed(() => props.expanded || props.publicCanvas);
const editor = ref<InstanceType<typeof PostEditor> | null>(null);
const privateContent = ref<InstanceType<typeof PrivateWritingContent> | null>(
  null,
);
const writer = ref<HTMLElement | null>(null);
const reviewActions = ref<HTMLElement | null>(null);
const resolutionFeedback = ref<HTMLElement | null>(null);
watch(
  () => props.workspace.replyResolution.value,
  async (resolution) => {
    if (
      !resolution ||
      resolution.busy ||
      resolution.threadId !==
        props.workspace.writing.state.value.context?.replyTarget?.threadId
    )
      return;
    await nextTick();
    resolutionFeedback.value?.focus({ preventScroll: true });
    resolutionFeedback.value?.scrollIntoView({ block: "nearest" });
  },
  { flush: "post" },
);
const detailsOpen = ref(false);
const toolsOpen = ref(false);
const previewOpen = ref(false);
const sourceMode = computed(() => editor.value?.editorMode === "source");
watch(sourceMode, (value) => {
  if (!value) previewOpen.value = false;
});
const optionsOpen = ref(false);
const optionsTarget = ref<HTMLElement | null>(null);
const attachmentPicker = ref<HTMLInputElement | null>(null);
const ordinaryReply = computed(() =>
  ["reply", "quick-quote"].includes(ownerState.value.context?.action ?? ""),
);
const hasLocalReply = computed(() =>
  props.workspace.writing.localReplyThreads.value.includes(
    state.value.context?.replyTarget?.threadId ?? "",
  ),
);
watch(
  () => ownerState.value.visible,
  (visible) => {
    if (visible || !ordinaryReply.value) return;
    toolsOpen.value = false;
    optionsOpen.value = false;
    previewOpen.value = false;
  },
);
defineExpose({
  focusReply: () => {
    if (ordinaryReply.value) editor.value?.focus(true);
  },
});
const replyText = (value: string) =>
  editorText(value, props.workspace.preferences.state.value.language);
function toggleTools() {
  if (props.workspace.writing.deferViewChange(toggleTools)) return;
  if (props.expanded) {
    editor.value?.focusTools();
    return;
  }
  toolsOpen.value = !toolsOpen.value;
  if (toolsOpen.value) editor.value?.focusTools();
}
function closeTools(event: KeyboardEvent) {
  if (!ordinaryReply.value || !toolsOpen.value || event.key !== "Escape")
    return;
  event.preventDefault();
  toolsOpen.value = false;
  editor.value?.focus();
}
watch(
  () => props.expanded,
  () => editor.value?.focus(true),
);
const ownerState = props.workspace.writing.state;
const state = computed(() => ({
  ...ownerState.value,
  context:
    ownerState.value.context?.action === "private-message"
      ? null
      : ownerState.value.context,
}));
const replyPost = computed(() => {
  const target = state.value.context?.replyTarget;
  const reading =
    props.workspace.threadHistory.state.value.result ??
    props.workspace.state.value.reading;
  return target && reading?.thread.id === target.threadId
    ? reading.thread.posts.find((post) => post.id === target.postId)
    : undefined;
});
const replyPostURL = computed(() =>
  state.value.context ? addressedPostURL(state.value.context) : null,
);
function postText(nodes: readonly ContentNode[]): string {
  return nodes
    .map((node) =>
      node.kind === "text"
        ? node.text
        : postText(node.children) +
          (node.kind === "element" &&
          ["p", "div", "br", "li"].includes(node.tag)
            ? "\n"
            : ""),
    )
    .join("");
}
const replyExcerpt = computed(() =>
  replyPost.value
    ? postText(replyPost.value.content)
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 180)
    : "",
);
function insertReplyQuote() {
  const post = replyPost.value;
  if (
    !post ||
    state.value.preparing ||
    state.value.publishing ||
    state.value.composing
  )
    return;
  props.workspace.writing.editor().command("appendQuote", {
    author: post.author,
    text: postText(post.content).trim(),
  });
  editor.value?.focus();
}
function removeReplyTarget() {
  const context = state.value.context;
  if (!context?.replyTarget) return;
  void props.workspace.writing.prepareReply(context.board.id, {
    threadId: context.replyTarget.threadId,
    postId: null,
    author: "",
    authorId: null,
  });
}
const titleInput = ref<HTMLInputElement | null>(null);
const categoryInput = ref<HTMLSelectElement | null>(null);
const optionFields = ref<HTMLElement | null>(null);
const categoryIssue = computed(() =>
  state.value.validationIssues.find((issue) => issue.field === "category"),
);
const optionIssue = (name: string) =>
  state.value.validationIssues.find(
    (issue) =>
      (issue.field === "option" || issue.field === "category") &&
      issue.name === name,
  );
const optionErrorId = (name: string) =>
  `writing-option-${encodeURIComponent(name)}-error`;
function optionAttributes(name: string) {
  return {
    "aria-invalid": optionIssue(name) ? true : undefined,
    "aria-describedby": optionIssue(name) ? optionErrorId(name) : undefined,
    "data-writing-option": name,
  };
}
const titleIssue = computed(() =>
  state.value.validationIssues.find((issue) => issue.field === "title"),
);
watch(
  () => state.value.validationFocus,
  async () => {
    const id = state.value.context?.id;
    await nextTick();
    if (state.value.composing || state.value.context?.id !== id) return;
    const issue = state.value.validationIssues[0];
    if (issue?.field === "title") titleInput.value?.focus();
    else if (issue?.field === "source") editor.value?.focus(false, true);
    else if (issue?.field === "category" && !ordinaryReply.value)
      categoryInput.value?.focus();
    else if (issue?.field === "option" || issue?.field === "category") {
      if (ordinaryReply.value) {
        toolsOpen.value = true;
        optionsOpen.value = true;
        await nextTick();
        await nextTick();
      }
      if (
        !state.value.visible ||
        state.value.composing ||
        state.value.context?.id !== id
      )
        return;
      Array.from(
        optionFields.value?.querySelectorAll<HTMLElement>(
          "[data-writing-option]",
        ) ?? [],
      )
        .find((input) => input.dataset.writingOption === issue.name)
        ?.focus();
    }
  },
);
const text = computed(() =>
  strings(props.workspace.preferences.state.value.language),
);
const privateReviewLabel = computed(() =>
  privateWritingText(
    "Review private message",
    props.workspace.preferences.state.value.language,
  ),
);
const writingHeading = computed(() => {
  const context = state.value.context;
  if (!context) return "";
  if (props.publicCanvas && context.draft)
    return insert(text.value.draftIn, context.board.label);
  if (context.action === "edit-post")
    return insert(text.value.editPost, context.editTarget?.postId ?? "");
  if (context.replyTarget)
    return insert(text.value.replyIn, context.replyTarget.threadId);
  return insert(
    context.draft ? text.value.draftIn : text.value.newThreadIn,
    context.board.label,
  );
});
const publicationReviewLabel = computed(() =>
  state.value.context?.draft
    ? text.value.reviewSavedDraft
    : state.value.context?.action === "edit-post"
      ? text.value.reviewEdit
      : text.value.reviewPublication,
);
const replyConflict = computed(() =>
  props.workspace.state.value.replyRecovery?.conflicts.find(
    (row) => row.threadId === state.value.context?.replyTarget?.threadId,
  ),
);
const replyAlternatives = computed(() =>
  props.workspace.state.value.replyRecovery?.alternatives.find(
    (row) => row.threadId === state.value.context?.replyTarget?.threadId,
  ),
);
const recoverySummary = computed(() => {
  if (replyConflict.value) return text.value.localReplyConflictSummary;
  const durable = props.workspace.state.value.replyRecovery;
  if (ordinaryReply.value && durable?.problem)
    return durable.problem.kind === "incompatible"
      ? text.value.localReplyIncompatible
      : text.value.localReplyUnsaved;
  const problem = props.workspace.state.value.recoveryProblem;
  if (problem?.kind === "incompatible")
    return text.value.writingRecoveryIncompatible;
  if (problem?.kind === "refused") return text.value.writingRecoveryRefused;
  if (state.value.recoveryAvailable === false)
    return text.value.writingRecoveryUnavailable;
  return state.value.recoveryAvailable &&
    state.value.acknowledged === state.value.context?.revision
    ? ordinaryReply.value
      ? text.value.localReplySaved
      : text.value.writingRecoveryCurrent
    : text.value.writingRecoveryPending;
});
const attachment = (value: string) =>
  attachmentText(
    description(value, props.workspace.preferences.state.value.language),
    props.workspace.preferences.state.value.language,
  );
const unresolved = props.workspace.writing.unresolvedAttachments;
async function selectAttachments(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = "";
  if (!files.length) return;
  const selection = props.workspace.writing.beginAttachmentSelection();
  try {
    const selected = await Promise.all(
      files.map(async (f) => ({
        name: f.name,
        type: f.type,
        bytes: new Uint8Array(await f.arrayBuffer()),
      })),
    );
    selection.complete(selected);
  } catch {
    selection.fail();
  }
}

async function reattachAttachment(event: Event, key: string) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  const selection = props.workspace.writing.beginAttachmentReattachment(key);
  try {
    await selection.complete({
      name: file.name,
      type: file.type,
      bytes: new Uint8Array(await file.arrayBuffer()),
    });
  } catch {
    selection.fail();
  }
}

function uploadLabel(
  upload: DeepReadonly<import("../forum-client").WritingUpload>,
) {
  const c = state.value.context;
  const status = props.workspace.writing.attachmentUnavailable(upload.key)
    ? "Unavailable"
    : upload.status === "uploaded" &&
        upload.referenceKind &&
        c?.source.includes(
          `[${upload.referenceKind}]${upload.serverId}[/${upload.referenceKind}]`,
        )
      ? "Inline referenced"
      : {
          selected: "Selected",
          uploading: "Uploading",
          uploaded: "Uploaded, unassociated",
          associated: "Saved association verified",
          uncertain: "Upload outcome uncertain",
          rejected: "Upload refused",
          reselect: "Reselect file bytes",
          removed: "Server file removed",
          removing: "Removing server file",
          "removal-uncertain": "Server removal uncertain",
        }[upload.status];
  return `${attachment(status)} · ${upload.name}`;
}
const removeUpload = ref<string | null>(null);
const currentOptions = computed(() => {
  const context = state.value.context;
  if (!context) return [];
  if (ordinaryReply.value && context.category)
    return [context.category, ...context.options];
  return context.options.filter(
    (option) =>
      !context.draft ||
      !["addfeed", "adddynamic", "adddynamic_doing"].includes(option.name),
  );
});

const resendDraftAttempt = computed(() =>
  state.value.context?.draftAttempts?.find(
    (a) => a.id === state.value.draftResend?.id,
  ),
);
function draftSummary(
  attempt: DeepReadonly<import("../forum-client").DraftAttempt>,
  revision = attempt.submission.revision,
) {
  const writing = attempt.submission.writing;
  const target = writing.draft
    ? text.value.draftAttemptTarget
        .replace("{thread}", writing.draft.threadId)
        .replace("{post}", writing.draft.postId)
    : text.value.newThread;
  return insert(
    text.value.draftAttemptDetails,
    attempt.operation === "publish"
      ? text.value.publishSavedDraft
      : text.value.saveForumDraft,
  )
    .replace("{account}", `${writing.account.name} (${writing.account.id})`)
    .replace("{board}", writing.board.id)
    .replace("{target}", target)
    .replace("{revision}", String(revision));
}
const candidateURLs = ref<Record<string, string>>({});
function effectLabel(
  options: readonly { name: string; label: string }[],
  name: string,
): string {
  return description(
    options.find((option) => option.name === name)?.label ?? "",
    props.workspace.preferences.state.value.language,
  );
}
function attachmentLabel(name: string) {
  return attachmentFieldLabel(
    name,
    props.workspace.preferences.state.value.language,
  );
}

function packetText(value: string) {
  return description(value, props.workspace.preferences.state.value.language);
}
function optionCaption(option: WritingOption) {
  if (option.name === "typeid") return text.value.writingCategory;
  return state.value.context?.redPacket && option.name.startsWith("hb_")
    ? packetText(option.label)
    : option.label;
}
function requestSend(event: MouseEvent) {
  if (event.detail > 1) return;
  void props.workspace.writing.sendReply();
}
function reviewFocusGuard() {
  const root = writer.value?.getRootNode();
  if (!(root instanceof ShadowRoot)) return () => false;
  const activation = root.activeElement;
  const document = root.ownerDocument;
  return () =>
    document.hasFocus() &&
    (root.activeElement
      ? root.activeElement === activation
      : document.activeElement === document.body);
}
function requestReview(refresh = false) {
  if (
    state.value.preparing ||
    state.value.publishing ||
    state.value.composing ||
    (state.value.publication && !refresh)
  )
    return;
  if (ownerState.value.context?.action === "private-message") {
    const canFocus = reviewFocusGuard();
    void props.workspace.writing.reviewPublication().then(async () => {
      await nextTick();
      if (!ownerState.value.visible || !ownerState.value.privateReview) return;
      if (!canFocus()) return;
      privateContent.value?.focusReview();
    });
    return;
  }
  if (refresh) props.workspace.writing.cancelPublicationReview();
  if (!props.publicCanvas) {
    void props.workspace.writing.reviewPublication();
    return;
  }
  const canFocus = reviewFocusGuard();
  void props.workspace.writing.reviewPublication().then(async () => {
    await nextTick();
    if (!props.publicCanvas || !state.value.visible || !state.value.publication)
      return;
    if (!canFocus()) return;
    reviewActions.value
      ?.querySelector<HTMLElement>(".prepared-review")
      ?.focus();
  });
}
function reviewShortcut(event: KeyboardEvent) {
  if (ordinaryReply.value) return;
  if (event.key !== "Enter" || (!event.ctrlKey && !event.metaKey)) return;
  const target = event.target;
  if (
    !(target instanceof HTMLElement) ||
    !target.matches("textarea, input, [contenteditable='true']")
  )
    return;
  if (event.isComposing || state.value.composing || event.keyCode === 229)
    return;
  event.preventDefault();
  event.stopPropagation();
  if (!event.repeat) requestReview();
}
function cancelReview() {
  if (props.workspace.writing.deferViewChange(cancelReview)) return;
  props.workspace.writing.cancelPublicationReview();
  editor.value?.focus();
}
function value(event: Event) {
  return (event.target as HTMLInputElement).value;
}
function updateOption(option: WritingOption, event: Event) {
  const context = state.value.context;
  if (!context || option.disabled) return;
  const next = {
    ...option,
    value: value(event),
    checked: (event.target as HTMLInputElement).checked ?? option.checked,
  };
  if (option.name === "typeid")
    props.workspace.writing.edit({ category: next });
  else
    props.workspace.writing.edit({
      options: context.options.map((item) =>
        item.name === option.name
          ? next
          : { ...item, choices: [...item.choices] },
      ),
    });
}
</script>
<template>
  <section
    v-if="ownerState.context"
    ref="writer"
    class="source-writing"
    :class="{
      'writing-expanded': fullEditor,
      'writing-canvas': publicCanvas,
      'private-dock': privateDock,
      'reply-composer': ordinaryReply,
      'reply-tools-open': toolsOpen,
    }"
    :aria-label="privateDock ?? text.writingContext"
    @keydown.capture="reviewShortcut"
    @keydown="closeTools"
    @compositionstart="workspace.writing.startComposition()"
    @compositionend="workspace.writing.endComposition()"
  >
    <header v-if="publicCanvas && state.context" class="writing-canvas-heading">
      <div>
        <h1>{{ writingHeading }}</h1>
        <WritingDestination
          :writing="state.context"
          :language="workspace.preferences.state.value.language"
          :category="category ?? 'neutral'"
          :board-in-heading="
            !!state.context.draft || state.context.action === 'new-thread'
          "
          compact
        />
      </div>
      <button @click="emit('parkCanvas')">{{ text.parkWriting }}</button>
    </header>
    <p v-if="state.compositionDeferred && !publicCanvas" role="status">
      {{ text.finishComposition }}
    </p>
    <div
      v-if="!ordinaryReply && !publicCanvas"
      class="writing-presentation-actions"
    >
      <WritingDestination
        v-if="privateDock"
        :writing="ownerState.context"
        :language="workspace.preferences.state.value.language"
        compact
      />
      <strong v-else class="composer-caption"
        >{{
          ownerState.context.action === "private-message"
            ? privateWritingText(
                "To {value}",
                workspace.preferences.state.value.language,
              ).replace("{value}", ownerState.context.recipient.name)
            : state.context?.replyTarget
              ? insert(text.replyIn, state.context.replyTarget.threadId)
              : state.context?.action === "edit-post"
                ? insert(text.editPost, state.context.editTarget?.postId ?? "")
                : text.newThread
        }}
        · {{ ownerState.context.account.name }}</strong
      >
      <button
        class="icon-button"
        :aria-label="expanded ? text.compactWriting : text.expandWriting"
        :title="expanded ? text.compactWriting : text.expandWriting"
        :aria-expanded="expanded"
        @click="emit('resize', !expanded)"
      >
        <WorkspaceIcon :name="expanded ? 'compact' : 'expand'" />
      </button>
      <button
        class="icon-button"
        :aria-label="text.returnReading"
        :title="text.returnReading"
        @click="
          ownerState.context.action === 'private-message'
            ? emit('parkPrivate')
            : workspace.writing.hide()
        "
      >
        <WorkspaceIcon name="minimize" />
      </button>
    </div>
    <WritingDestination
      v-if="state.context && !publicCanvas"
      :class="{ 'sr-only': ordinaryReply && !elsewhere }"
      :writing="state.context"
      :current-actor="workspace.writing.currentActor.value"
      :language="workspace.preferences.state.value.language"
      :category="category ?? 'neutral'"
      :plain-target="ordinaryReply"
      compact
    />
    <div
      v-if="state.context?.replyTarget?.postId"
      :data-category="category ?? 'neutral'"
      class="reply-target-strip"
      role="group"
      :aria-label="text.replyTarget"
    >
      <div>
        <strong>
          <a
            v-if="replyPostURL"
            :href="replyPostURL"
            :aria-label="
              insert(
                text.addressedTo.replace(
                  '{post}',
                  state.context.replyTarget.postId,
                ),
                state.context.replyTarget.author,
              )
            "
          >
            <span class="reply-target-author">{{
              state.context.replyTarget.author
            }}</span>
            <span class="reply-target-number"
              >· {{ text.post }} {{ state.context.replyTarget.postId }}</span
            >
          </a>
          <template v-else>{{ state.context.replyTarget.author }}</template>
        </strong>
        <p>{{ replyExcerpt || text.replyExcerptUnavailable }}</p>
      </div>
      <button
        :disabled="
          !replyPost || state.preparing || state.publishing || state.composing
        "
        :title="text.quotePostExplanation"
        :aria-label="text.insertQuotedPost"
        class="reply-insert-quote"
        @click="insertReplyQuote"
      >
        <WorkspaceIcon name="quote" />
      </button>
      <button
        :aria-label="text.removeReplyTarget"
        :disabled="workspace.writing.replyBlocked.value || state.publishing"
        @click="removeReplyTarget"
      >
        ×
      </button>
    </div>
    <p v-if="elsewhere && !publicCanvas" class="writing-mismatch" role="status">
      {{ text.writingElsewhere }}
    </p>
    <div
      v-if="ownerState.context?.action === 'private-message'"
      class="writing-content"
    >
      <PrivateWritingContent
        ref="privateContent"
        :workspace="workspace"
        :expanded="expanded"
        :docked="!!privateDock"
      />
    </div>
    <div v-if="state.context" class="writing-content">
      <p v-if="publicCanvas && state.compositionDeferred" role="status">
        {{ text.finishComposition }}
      </p>
      <PrivateAttemptHistory :workspace="workspace" />
      <h1 v-if="expanded && !ordinaryReply && !publicCanvas">
        {{ writingHeading }}
      </h1>
      <p v-if="state.context.draft">
        {{ insert(text.draftIdentity, state.context.draft.threadId) }}
      </p>
      <section
        v-if="
          state.recoveryAvailable === false ||
          workspace.state.value.recoveryProblem ||
          (ordinaryReply && workspace.state.value.replyRecovery?.problem)
        "
        class="writing-recovery"
        :aria-label="text.writingRecovery"
      >
        <p
          :role="
            ordinaryReply || state.recoveryAvailable === false
              ? 'alert'
              : 'status'
          "
        >
          {{ recoverySummary }}
        </p>
      </section>
      <p v-if="state.context.redPacket" role="alert">
        {{ text.writingFinancialConsequences }}
      </p>
      <p v-if="!state.accountVerified" role="alert">
        {{
          ordinaryReply
            ? text.sharedReplyPaused
            : insert(
                state.accountObservation.kind === "guest"
                  ? text.writingSignedOut
                  : state.accountObservation.kind === "member" &&
                      state.accountObservation.id !== state.context.account.id
                    ? text.writingAccountChanged
                    : text.writingPaused,
                state.context.account.name,
              )
        }}
      </p>
      <p v-if="unresolved.length" role="alert">
        {{ insert(text.unresolvedAttachments, unresolved.join(", ")) }}
      </p>
      <label
        v-if="
          !state.context.replyTarget && state.context.titleAvailable !== false
        "
        >{{ text.writingTitle
        }}<input
          ref="titleInput"
          :disabled="workspace.writing.replyBlocked.value"
          :aria-invalid="titleIssue ? 'true' : undefined"
          :aria-describedby="titleIssue ? 'writing-title-error' : undefined"
          :value="state.context.title"
          @input="workspace.writing.edit({ title: value($event) })"
      /></label>
      <p v-if="titleIssue" id="writing-title-error" role="alert">
        {{
          validationText(titleIssue, workspace.preferences.state.value.language)
        }}
      </p>
      <label v-if="!ordinaryReply && state.context.category"
        >{{ text.writingCategory
        }}<select
          ref="categoryInput"
          :aria-invalid="categoryIssue ? 'true' : undefined"
          :aria-describedby="
            categoryIssue ? 'writing-category-error' : undefined
          "
          :aria-label="text.writingCategory"
          :value="state.context.category.value"
          :disabled="
            workspace.writing.replyBlocked.value ||
            state.context.category.disabled
          "
          @change="
            updateOption(state.context.category as WritingOption, $event)
          "
        >
          <option
            v-for="choice in state.context.category.choices"
            :key="choice.value"
            :value="choice.value"
            :disabled="choice.disabled"
          >
            {{ choice.label }}
          </option>
        </select></label
      >
      <p
        v-if="!ordinaryReply && categoryIssue"
        id="writing-category-error"
        role="alert"
      >
        {{
          validationText(
            categoryIssue,
            workspace.preferences.state.value.language,
          )
        }}
      </p>
      <ReplyConflict
        v-if="replyConflict"
        :row="replyConflict"
        :busy="workspace.replyResolution.value?.busy ?? false"
        :language="workspace.preferences.state.value.language"
        @discard="(row, version) => workspace.discardReply(row, version)"
        @choose="
          (row, version) =>
            workspace.chooseReply(JSON.parse(JSON.stringify(row)), version)
        "
      />
      <ReplyConflict
        v-if="replyAlternatives"
        :row="replyAlternatives"
        alternatives
        :language="workspace.preferences.state.value.language"
        :busy="workspace.replyResolution.value?.busy ?? false"
        @discard="(row, version) => workspace.discardReply(row, version)"
        @choose="
          (row, version) =>
            workspace.chooseReply(JSON.parse(JSON.stringify(row)), version)
        "
      />
      <p
        v-if="
          workspace.replyResolution.value?.threadId ===
          state.context.replyTarget?.threadId
        "
        ref="resolutionFeedback"
        role="status"
        tabindex="-1"
      >
        {{
          description(
            workspace.replyResolution.value?.message ?? "",
            workspace.preferences.state.value.language,
          )
        }}
      </p>
      <p v-if="workspace.writing.replyPublicationBlocked.value" role="alert">
        {{
          workspace.writing.replySendBlocked.value
            ? replyText(
                "Another Send waits while an existing reply is sending or unresolved. You can keep writing.",
              )
            : text.localReplyUnsettled
        }}
      </p>
      <PostEditor
        ref="editor"
        :key="state.context.id + workspace.writing.editorGeneration.value"
        :workspace="workspace"
        :expanded="fullEditor"
        :portal="portal"
        :reply="ordinaryReply"
        :tools-open="toolsOpen"
      >
        <template v-if="ordinaryReply && !expanded" #leading>
          <button
            class="icon-button reply-plus"
            :aria-label="replyText('Reply tools')"
            :title="replyText('Reply tools')"
            :aria-expanded="expanded || toolsOpen"
            :disabled="state.composing"
            @click="toggleTools"
          >
            <WorkspaceIcon name="plus" />
          </button>
        </template>
        <template v-if="ordinaryReply" #expansion>
          <button
            class="icon-button reply-expansion"
            :aria-label="expanded ? text.compactWriting : text.expandWriting"
            :title="expanded ? text.compactWriting : text.expandWriting"
            :aria-expanded="expanded"
            @click="emit('resize', !expanded)"
          >
            <WorkspaceIcon :name="expanded ? 'compact' : 'expand'" />
          </button>
        </template>
        <template v-if="ordinaryReply" #trailing>
          <button
            class="primary-action reply-review"
            :aria-label="text.sendReply"
            :title="text.sendReply"
            :disabled="
              workspace.writing.replyBlocked.value ||
              workspace.writing.replyPublicationBlocked.value ||
              state.preparing ||
              state.publishing ||
              state.composing
            "
            @click="requestSend"
          >
            <WorkspaceIcon name="send" /><span>{{ replyText("Send") }}</span>
          </button>
        </template>
        <template v-if="ordinaryReply" #tools>
          <ToolbarButton
            :disabled="
              !state.accountVerified || state.publishing || state.composing
            "
            :aria-label="attachment('Select attachments')"
            :title="attachment('Select attachments')"
            @mousedown.prevent
            @click="attachmentPicker?.click()"
            ><WorkspaceIcon name="attachment"
          /></ToolbarButton>
          <input
            ref="attachmentPicker"
            class="reply-attachment-picker"
            aria-hidden="true"
            tabindex="-1"
            hidden
            type="file"
            multiple
            :aria-label="attachment('Select attachments')"
            :disabled="
              !state.accountVerified || state.publishing || state.composing
            "
            @change="selectAttachments"
          />
          <ReplyToolbarPopover
            v-model:open="optionsOpen"
            :label="text.currentFormOptions"
            icon="settings"
            :portal="portal"
            :disabled="state.composing"
            ><div ref="optionsTarget"
          /></ReplyToolbarPopover>
          <DropdownMenuRoot
            v-if="
              sourceMode ||
              workspace.writing.replyFormCheckNeeded.value ||
              hasLocalReply ||
              state.context.replyTarget?.postId
            "
            :modal="false"
          >
            <ToolbarButton as-child :disabled="state.composing"
              ><DropdownMenuTrigger
                :disabled="state.composing"
                :aria-label="replyText('More writing actions')"
                :title="replyText('More writing actions')"
                @mousedown.prevent
                ><WorkspaceIcon name="more" /></DropdownMenuTrigger
            ></ToolbarButton>
            <DropdownMenuPortal :to="portal"
              ><DropdownMenuContent
                class="thread-options-menu"
                :side-offset="8"
                align="end"
                :collision-padding="12"
                @close-auto-focus.prevent="editor?.focus()"
              >
                <DropdownMenuItem
                  v-if="sourceMode"
                  @select="previewOpen = !previewOpen"
                  >{{ replyText("Preview") }}</DropdownMenuItem
                >
                <DropdownMenuItem
                  v-if="workspace.writing.replyFormCheckNeeded.value"
                  :disabled="
                    workspace.writing.replyBlocked.value ||
                    workspace.writing.replyPublicationBlocked.value ||
                    state.preparing ||
                    state.publishing
                  "
                  @select="workspace.writing.check()"
                  >{{ text.checkWriting }}</DropdownMenuItem
                >
                <DropdownMenuItem
                  v-if="state.context.replyTarget?.postId"
                  :disabled="
                    workspace.writing.replyBlocked.value ||
                    state.preparing ||
                    state.publishing
                  "
                  @select="
                    workspace.writing.prepare(state.context.board.id, false, {
                      threadId: state.context.replyTarget.threadId,
                      postId: null,
                      author: '',
                      authorId: null,
                    })
                  "
                  >{{ text.ordinaryReply }}</DropdownMenuItem
                >
                <DropdownMenuItem v-if="hasLocalReply" @select="emit('park')">{{
                  text.returnReading
                }}</DropdownMenuItem>
              </DropdownMenuContent></DropdownMenuPortal
            >
          </DropdownMenuRoot>
        </template>
      </PostEditor>
      <section
        v-if="ordinaryReply && sourceMode && previewOpen"
        class="reply-preview"
        :aria-label="replyText('Preview')"
      >
        <button @click="previewOpen = false">
          {{ replyText("Close preview") }}
        </button>
        <p>
          {{
            reviewText(
              "This read-only preview does not guarantee native rendering, notification delivery or publication. Links, images and attachment references are inert. Protected or unsupported markup is retained literally; inspect the complete source.",
              workspace.preferences.state.value.language,
            )
          }}
        </p>
        <pre
          v-if="
            state.context.options.some(
              (option) => option.name === 'bbcodeoff' && option.checked,
            )
          "
          >{{ state.context.source }}</pre>
        <InertSourcePreview
          v-else
          :source="state.context.source"
          :language="workspace.preferences.state.value.language"
        />
      </section>
      <details
        v-if="!ordinaryReply"
        class="writing-details"
        @toggle="detailsOpen = ($event.target as HTMLDetailsElement).open"
      >
        <summary>{{ text.writingDetails }}</summary>
        <p v-if="!state.context.draft">{{ text.localWriting }}</p>
        <p v-if="state.context.replyTarget?.postId">
          {{ text.addressedExplanation }}
        </p>
        <p v-else-if="state.context.replyTarget">
          {{ text.replyDeliveryUnknown }}
        </p>
        <p>{{ text.writingShortcut }}</p>
        <div class="writing-actions">
          <button
            :disabled="
              workspace.writing.replyBlocked.value ||
              workspace.writing.replyPublicationBlocked.value ||
              state.preparing ||
              state.publishing
            "
            @click="workspace.writing.check()"
          >
            {{ text.checkWriting }}
          </button>
          <button
            v-if="!ordinaryReply"
            :disabled="
              workspace.writing.replyBlocked.value ||
              workspace.writing.replyPublicationBlocked.value ||
              state.preparing ||
              state.publishing
            "
            @click="workspace.writing.check(true)"
          >
            {{ text.prepareTextCopy }}
          </button>
        </div>
        <button
          v-if="state.context.replyTarget?.postId"
          @click="
            workspace.writing.prepare(state.context.board.id, false, {
              threadId: state.context.replyTarget.threadId,
              postId: null,
              author: '',
              authorId: null,
            })
          "
        >
          {{ text.ordinaryReply }}
        </button>
      </details>
      <section v-if="state.copy" role="alert">
        <p>
          {{
            insert(text.copyWritingPrompt, state.context.account.name).replace(
              "{account}",
              state.copy.prepared.account.name,
            )
          }}
        </p>
        <p>{{ text.copyWritingLimits }}</p>
        <button @click="workspace.writing.cancelCopy()">
          {{ text.keepWriting }}
        </button>
        <button
          :disabled="workspace.writing.replyBlocked.value || state.publishing"
          @click="workspace.writing.confirmCopy()"
        >
          {{ text.replaceTextCopy }}
        </button>
      </section>
      <button
        v-if="state.context.draftSaveAvailable"
        :disabled="
          workspace.writing.replyBlocked.value ||
          workspace.writing.replyPublicationBlocked.value ||
          state.preparing ||
          state.publishing
        "
        @click="workspace.writing.saveDraft()"
      >
        {{ text.saveForumDraft }}
      </button>
      <section v-if="state.fundedDraftReview" aria-label="Funded draft review">
        <h3>
          {{
            packetText("Fund draft — deduct {amount} credits now").replace(
              "{amount}",
              state.fundedDraftReview.writing.options.find(
                (o) => o.name === "hb_total",
              )?.value ?? "",
            )
          }}
        </h3>
        <p>
          {{
            packetText(
              "The packet is active before thread publication. Its conditions and expiry apply immediately; an unpublished draft does not make the packet private or inactive.",
            )
          }}
        </p>
        <ul>
          <li
            v-for="option in state.fundedDraftReview.writing.options.filter(
              (o) => o.name.startsWith('hb_'),
            )"
            :key="option.name"
          >
            {{ packetText(option.label) }}:
            {{
              option.name === "hb_password"
                ? packetText(option.value ? "present (not displayed)" : "none")
                : option.kind === "checkbox"
                  ? option.checked
                  : (option.choices.find((c) => c.value === option.value)
                      ?.label ?? option.value)
            }}
          </li>
        </ul>
        <button @click="workspace.writing.cancelFundedDraft()">
          {{ packetText("Cancel funded draft save") }}
        </button>
        <button
          :disabled="state.publishing || state.preparing || state.composing"
          @click="workspace.writing.confirmFundedDraft()"
        >
          {{ packetText("Confirm funded draft save") }}
        </button>
      </section>
      <button
        v-if="state.context.draft && !publicCanvas"
        :disabled="
          workspace.writing.replyBlocked.value ||
          workspace.writing.replyPublicationBlocked.value ||
          state.preparing ||
          state.publishing
        "
        @click="requestReview(true)"
      >
        {{ text.reviewSavedDraft }}
      </button>
      <section
        v-for="attempt in state.context.draftAttempts"
        :key="attempt.id"
        role="status"
      >
        <p>{{ draftSummary(attempt) }}</p>
        <p>
          {{
            description(
              attempt.message,
              workspace.preferences.state.value.language,
            )
          }}
        </p>
        <section v-if="attempt.redPacket" aria-label="Red-packet result">
          <p>
            {{ packetText("Packet state:") }}
            {{ packetText(attempt.redPacket.state) }}
          </p>
          <p v-for="condition in attempt.redPacket.conditions" :key="condition">
            {{
              condition.startsWith("Greeting: ")
                ? packetText("Greeting") + ": " + condition.slice(10)
                : condition.split(": ").map(packetText).join(": ")
            }}
          </p>
          <p>
            {{
              packetText(
                "Exact passphrase, recipients, total, shares and expiry deadline are not confirmed by presence flags.",
              )
            }}
          </p>
          <section v-if="attempt.redPacket.ledger?.state === 'observed'">
            <p>
              {{
                packetText("Observed credit rows (current returned page only)")
              }}
            </p>
            <ul>
              <li
                v-for="(row, index) in attempt.redPacket.ledger.rows"
                :key="index"
              >
                {{ row.operation }} · {{ row.change }} · {{ row.details }} ·
                {{ row.time }}
              </li>
            </ul>
            <p v-if="!attempt.redPacket.ledger.rows.length">
              {{
                packetText(
                  "No packet-credit rows were observed on this page. This does not prove no debit or refund occurred.",
                )
              }}
            </p>
          </section>
          <p v-else>
            {{
              packetText(
                "Credit ledger unavailable. No financial effect has been confirmed.",
              )
            }}
          </p>
          <p>
            {{
              packetText(
                "Credit attribution remains unknown. A thread or packet label does not establish a debit or refund.",
              )
            }}
          </p>
          <p
            v-if="
              ['expired', 'withdrawn', 'closed'].includes(
                attempt.redPacket.state,
              ) || attempt.status === 'moderation'
            "
          >
            {{
              packetText(
                "If an expected refund is missing, contact a moderator for assistance. Refund conditions and timing have not been verified.",
              )
            }}
          </p>
        </section>
        <p
          v-else-if="
            attempt.submission.writing.redPacket ||
            attempt.submission.writing.existingRedPacket
          "
        >
          {{
            packetText(
              "Packet and credit observations were not retained. Their outcomes remain unknown.",
            )
          }}
        </p>
        <button
          v-if="['uncertain', 'moderation'].includes(attempt.status)"
          :aria-label="insert(text.checkOriginalDraft, attempt.id)"
          :disabled="state.publishing || state.preparing"
          @click="workspace.writing.checkDraft(attempt.id)"
        >
          {{ text.checkThreadResult }}
        </button>
        <button
          v-if="workspace.writing.canResendDraft(attempt.id)"
          :aria-label="insert(text.reviewDraftResend, attempt.id)"
          @click="workspace.writing.warnDraftResend(attempt.id)"
        >
          {{ text.prepareAnotherAttempt }}
        </button>
      </section>
      <section v-if="state.draftResend && resendDraftAttempt" role="alert">
        <p>{{ text.draftResendWarning }}</p>
        <p v-if="resendDraftAttempt.submission.writing.redPacket">
          {{
            packetText(
              "A further red-packet attempt can deduct additional credits and create a duplicate thread or packet. The original unknown attempt remains unresolved.",
            )
          }}
        </p>
        <p>
          {{ draftSummary(resendDraftAttempt, state.draftResend.revision) }}
        </p>
        <button @click="workspace.writing.cancelDraftResend()">
          {{ text.cancelDraftResend }}
        </button>
        <button
          :disabled="state.publishing || state.preparing || state.composing"
          @click="workspace.writing.confirmDraftResend()"
        >
          {{ text.confirmDraftResend }}
        </button>
      </section>
      <section
        v-for="attempt in workspace.writing.contextAttemptHistory.value"
        :key="attempt.id"
        role="status"
      >
        <p>
          {{
            description(
              attempt.message,
              workspace.preferences.state.value.language,
            )
          }}
        </p>
        <section v-if="attempt.redPacket" aria-label="Red-packet result">
          <p>
            {{ packetText("Packet state:") }}
            {{ packetText(attempt.redPacket.state) }}
          </p>
          <p v-for="condition in attempt.redPacket.conditions" :key="condition">
            {{
              condition.startsWith("Greeting: ")
                ? packetText("Greeting") + ": " + condition.slice(10)
                : condition.split(": ").map(packetText).join(": ")
            }}
          </p>
          <p>
            {{
              packetText(
                "Exact passphrase, recipients, total, shares and expiry deadline are not confirmed by presence flags.",
              )
            }}
          </p>
          <section v-if="attempt.redPacket.ledger?.state === 'observed'">
            <p>
              {{
                packetText("Observed credit rows (current returned page only)")
              }}
            </p>
            <ul>
              <li
                v-for="(row, index) in attempt.redPacket.ledger.rows"
                :key="index"
              >
                {{ row.operation }} · {{ row.change }} · {{ row.details }} ·
                {{ row.time }}
              </li>
            </ul>
            <p v-if="!attempt.redPacket.ledger.rows.length">
              {{
                packetText(
                  "No packet-credit rows were observed on this page. This does not prove no debit or refund occurred.",
                )
              }}
            </p>
          </section>
          <p v-else>
            {{
              packetText(
                "Credit ledger unavailable. No financial effect has been confirmed.",
              )
            }}
          </p>
          <p>
            {{
              packetText(
                "Credit attribution remains unknown. A thread or packet label does not establish a debit or refund.",
              )
            }}
          </p>
          <p
            v-if="
              ['expired', 'withdrawn', 'closed'].includes(
                attempt.redPacket.state,
              ) || attempt.status === 'moderation'
            "
          >
            {{
              packetText(
                "If an expected refund is missing, contact a moderator for assistance. Refund conditions and timing have not been verified.",
              )
            }}
          </p>
        </section>
        <details v-if="attempt.replyComparison" open>
          <summary>{{ text.replyComparison }}</summary>
          <p>{{ text.replyComparisonLimits }}</p>
          <label v-if="attempt.replyComparison.before"
            >{{ text.replyBeforeSource
            }}<textarea
              readonly
              :value="attempt.replyComparison.before.source"
            />
          </label>
          <p v-else>{{ text.replyBeforeUnknown }}</p>
          <label
            >{{ text.replyObservedSource
            }}<textarea
              readonly
              :value="attempt.replyComparison.observed.source"
            />
          </label>
        </details>
        <template v-if="attempt.result?.verification">
          <p
            v-for="normalization in attempt.result.verification.normalizations"
            :key="normalization.name"
          >
            {{ text.normalizedStoredPrice }}
          </p>
          <p
            v-for="normalization in attempt.result.verification
              .attachmentNormalizations ?? []"
            :key="normalization.name"
          >
            {{
              insert(
                text.normalizedStoredAttachmentPrice,
                /^attachnew\[([1-9]\d*)\]\[price\]$/.exec(
                  normalization.name,
                )?.[1] ?? "",
              )
            }}
          </p>
          <ul v-if="attempt.result.verification.creationEffects.length">
            <li
              v-for="effect in attempt.result.verification.creationEffects"
              :key="effect.name"
            >
              {{
                effectLabel(
                  attempt.publication.submission.writing.options,
                  effect.name,
                )
              }}:
              <span>{{
                effect.outcome === "unknown"
                  ? text.deliveryUnverified
                  : text.effectNotRequested
              }}</span>
              <span v-if="effect.requested && !effect.included">
                · {{ text.effectNotIncluded }}</span
              >
            </li>
          </ul>
        </template>
        <p v-else-if="attempt.result">{{ text.legacyStoredConfirmation }}</p>
        <a
          v-if="attempt.result"
          :href="attempt.result.url"
          @click.prevent="workspace.openThread(attempt.result.url)"
          >{{
            attempt.publication.submission.writing.replyTarget
              ? text.openConfirmedPost
              : text.openConfirmedThread
          }}</a
        >
        <template
          v-if="
            attempt.status === 'uncertain' ||
            attempt.status === 'moderation' ||
            attempt.redPacket
          "
        >
          <label v-if="state.context.action !== 'edit-post'"
            >{{ text.candidateThreadURL
            }}<input
              v-model="candidateURLs[attempt.id]"
              type="url"
              :placeholder="attempt.candidateURL ?? ''"
          /></label>
          <button
            :disabled="workspace.writing.replyBlocked.value || state.publishing"
            @click="
              workspace.writing.checkResult(
                attempt.id,
                candidateURLs[attempt.id],
              )
            "
          >
            {{ text.checkThreadResult }}
          </button>
          <button
            v-if="attempt.status === 'uncertain'"
            :disabled="!attempt.checked || state.publishing"
            @click="workspace.writing.warnResend(attempt.id)"
          >
            {{ text.prepareAnotherAttempt }}
          </button>
        </template>
      </section>
      <section v-if="state.resend" role="alert">
        <p v-if="state.context.redPacket">
          {{
            packetText(
              "A further red-packet attempt can deduct additional credits and create a duplicate thread or packet. The original unknown attempt remains unresolved.",
            )
          }}
        </p>
        <p>
          {{
            state.context.action === "edit-post"
              ? text.editRepeatWarning
              : ordinaryReply
                ? replyText(
                    "The earlier reply may already exist. Sending again may create a duplicate reply or repeat a merged reply. This cannot undo the first attempt.",
                  )
                : text.duplicatePublicationWarning
          }}
        </p>
        <button @click="workspace.writing.cancelResend()">
          {{ text.keepOriginalAttempt }}
        </button>
        <button @click="workspace.writing.confirmResend()">
          {{
            ordinaryReply
              ? replyText("Accept duplicate risk and send")
              : text.acceptDuplicateReview
          }}
        </button>
      </section>
      <section v-if="state.conflict" role="alert">
        <h2>{{ text.latestServerVersion }}</h2>
        <p>{{ text.editCompare }}</p>
        <p>{{ text.writingTitle }}: {{ state.conflict.title }}</p>
        <label
          >{{ text.latestServerSource
          }}<textarea readonly :value="state.conflict.source" rows="8" />
        </label>
        <ul>
          <li
            v-for="option in [
              ...(state.conflict.category ? [state.conflict.category] : []),
              ...state.conflict.options,
            ]"
            :key="option.name"
          >
            {{ optionCaption(option as WritingOption) }}:
            {{ option.kind === "checkbox" ? option.checked : option.value
            }}{{ option.disabled ? ` (${text.disabledOption})` : "" }}
          </li>
        </ul>
        <p>
          {{ text.attachmentReferences }}:
          {{
            state.conflict.uploadedReferences.join(", ") || text.noReferences
          }}
        </p>
        <ul>
          <li
            v-for="field in state.conflict.attachmentFields"
            :key="field.name"
          >
            {{ attachmentLabel(field.name) }}: {{ field.value
            }}{{ field.disabled ? ` (${text.disabledOption})` : "" }}
          </li>
        </ul>
        <button @click="workspace.writing.warnReload()">
          {{ text.reloadLatest }}
        </button>
        <p>{{ text.manualEditExplanation }}</p>
        <button @click="workspace.writing.reconcileEdit('manual')">
          {{ text.reconcileManually }}
        </button>
        <button @click="workspace.writing.warnOverwrite()">
          {{ text.saveMyVersion }}
        </button>
        <section v-if="state.reloadWarning">
          <p>{{ text.reloadEditWarning }}</p>
          <button @click="workspace.writing.cancelConflictWarning()">
            {{ text.keepLocalWriting }}</button
          ><button @click="workspace.writing.reconcileEdit('reload')">
            {{ text.discardReloadLatest }}
          </button>
        </section>
        <section v-if="state.overwriteWarning">
          <p>{{ text.overwriteEditWarning }}</p>
          <button @click="workspace.writing.cancelConflictWarning()">
            {{ text.keepLocalWriting }}</button
          ><button @click="workspace.writing.reconcileEdit('overwrite')">
            {{ text.acceptOverwriteReview }}
          </button>
        </section>
      </section>
      <WritingDestination
        v-if="expanded && !state.publication && !ordinaryReply && !publicCanvas"
        :category="category ?? 'neutral'"
        :writing="state.context"
        :language="workspace.preferences.state.value.language"
        review
      />
      <div ref="reviewActions" class="writing-actions">
        <PreparedPublication
          v-if="state.publication && !ordinaryReply"
          :publication="state.publication"
          :category="category ?? 'neutral'"
          :language="workspace.preferences.state.value.language"
          :tabindex="publicCanvas ? -1 : undefined"
        >
          <button
            :disabled="workspace.writing.replyBlocked.value || state.publishing"
            @click="cancelReview"
          >
            {{
              reviewText(
                "Cancel review and return to writing",
                workspace.preferences.state.value.language,
              )
            }}
          </button>
          <template v-if="state.publication.submission.writing.redPacket">
            <p>
              {{
                packetText(
                  "Publish red packet — deduct {amount} credits",
                ).replace(
                  "{amount}",
                  state.publication.submission.writing.options.find(
                    (o) => o.name === "hb_total",
                  )?.value ?? "",
                )
              }}
            </p>
            <ul>
              <li
                v-for="option in state.publication.submission.writing.options.filter(
                  (o) => o.name.startsWith('hb_'),
                )"
                :key="option.name"
              >
                {{ packetText(option.label) }}:
                {{
                  option.name === "hb_password"
                    ? packetText(
                        option.value ? "present (not displayed)" : "none",
                      )
                    : option.kind === "checkbox"
                      ? option.checked
                      : (option.choices.find((c) => c.value === option.value)
                          ?.label ?? option.value)
                }}
              </li>
            </ul>
            <p>
              {{
                packetText(
                  "Credits may be deducted when sent. No top-ups or silent re-funding are supported.",
                )
              }}
            </p>
          </template>
          <p v-if="state.publication.submission.writing.draft">
            {{
              insert(
                text.savedDraftReview,
                state.publication.submission.writing.draft.threadId,
              )
            }}
          </p>
          <p
            v-else-if="
              state.publication.submission.writing.action === 'edit-post'
            "
          >
            {{
              insert(text.editReview, state.publication.submission.revision)
                .replace(
                  "{post}",
                  state.publication.submission.writing.editTarget?.postId ?? "",
                )
                .replace(
                  "{account}",
                  state.publication.submission.writing.account.name,
                )
            }}
          </p>
          <p v-else>
            {{
              insert(
                state.publication.submission.writing.replyTarget
                  ? text.replyPublicationReview
                  : text.publicationReview,
                state.publication.submission.revision,
              )
                .replace(
                  "{thread}",
                  state.publication.submission.writing.replyTarget?.threadId ??
                    "",
                )
                .replace(
                  "{account}",
                  state.publication.submission.writing.account.name,
                )
                .replace(
                  "{board}",
                  state.publication.submission.writing.board.label,
                )
            }}
          </p>
          <button
            :disabled="workspace.writing.replyBlocked.value || state.publishing"
            @click="
              state.context.draft
                ? workspace.writing.publishReviewedDraft()
                : workspace.writing.publish()
            "
          >
            {{
              state.publication.submission.writing.draft
                ? text.confirmSavedDraft
                : state.publication.submission.writing.action === "edit-post"
                  ? text.saveEditedPost
                  : state.publication.submission.writing.replyTarget
                    ? text.sendReply
                    : state.publication.submission.writing.redPacket
                      ? packetText("Publish red packet")
                      : text.publishThread
            }}
          </button>
        </PreparedPublication>
      </div>
      <section
        class="writing-attachments"
        :aria-label="attachment('Attachment authoring')"
      >
        <div v-if="removeUpload" role="alert">
          <p>
            {{
              attachment(
                "This removes the server file immediately and cannot be undone by discarding local writing. Body references are separate.",
              )
            }}
          </p>
          <button
            @click="
              workspace.writing.removeServerAttachment(removeUpload);
              removeUpload = null;
            "
          >
            {{ attachment("Confirm immediate file removal") }}
          </button>
          <button @click="removeUpload = null">
            {{ attachment("Keep server file") }}
          </button>
        </div>
        <label
          v-if="!ordinaryReply"
          v-show="fullEditor || detailsOpen || toolsOpen"
          >{{ attachment("Select attachments")
          }}<input
            type="file"
            multiple
            :disabled="!state.accountVerified || state.publishing"
            @change="selectAttachments"
        /></label>
        <ul>
          <li v-for="upload in state.context.uploads ?? []" :key="upload.key">
            <p>{{ uploadLabel(upload) }}</p>
            <template
              v-if="workspace.writing.attachmentUnavailable(upload.key)"
            >
              <p>
                {{
                  attachment(
                    "Reattach replaces every exact use of this attachment, including quoted and code examples. A server reference uploads the selected replacement for the current account; local file selection alone does not upload.",
                  )
                }}
              </p>
              <label
                >{{ attachment("Reattach")
                }}<input
                  type="file"
                  :aria-label="`${attachment('Reattach')} ${upload.name}`"
                  :disabled="
                    !state.accountVerified ||
                    state.publishing ||
                    state.composing ||
                    workspace.writing.replyBlocked.value ||
                    workspace.writing.attachmentBusy.value
                  "
                  @change="reattachAttachment($event, upload.key)"
              /></label>
              <p>
                {{
                  attachment(
                    "Remove deletes every exact reference for this attachment, including quoted and code examples. No server file is deleted.",
                  )
                }}
              </p>
              <button
                :aria-label="`${attachment('Remove')} ${upload.name}`"
                :disabled="
                  state.publishing ||
                  state.composing ||
                  workspace.writing.replyBlocked.value ||
                  workspace.writing.attachmentBusy.value
                "
                @click="
                  workspace.writing.removeUnavailableAttachment(upload.key)
                "
              >
                {{ attachment("Remove") }}
              </button>
            </template>
            <button
              v-if="
                upload.status === 'associated' &&
                upload.originalSha256 &&
                upload.storedPost
              "
              :aria-label="`${attachment('Check stored bytes')} ${upload.name}`"
              @click="workspace.writing.checkStoredAttachment(upload.key)"
            >
              {{ attachment("Check stored bytes") }}
            </button>
            <button
              v-if="
                ['uploaded', 'associated'].includes(upload.status) &&
                !workspace.writing.attachmentUnavailable(upload.key)
              "
              :aria-label="`${attachment('Remove server file')} ${upload.name}`"
              @click="removeUpload = upload.key"
            >
              {{ attachment("Remove server file") }}
            </button>
            <button
              v-if="upload.status === 'removal-uncertain'"
              @click="
                workspace.writing.removeServerAttachment(upload.key, true)
              "
            >
              {{ attachment("Check file removal result") }}
            </button>
            <button
              v-if="
                [
                  'selected',
                  'uploading',
                  'rejected',
                  'reselect',
                  'uncertain',
                  'removed',
                ].includes(upload.status) &&
                !workspace.writing.attachmentUnavailable(upload.key)
              "
              :disabled="
                workspace.writing.replyBlocked.value || state.publishing
              "
              :aria-label="`${attachment('Remove local selection')} ${upload.name}`"
              @click="workspace.writing.removeLocalAttachment(upload.key)"
            >
              {{ attachment("Remove local selection") }}
            </button>
            <p>{{ attachment(upload.message) }}</p>
            <progress
              v-if="upload.status === 'uploading'"
              :aria-label="attachment('Attachment upload progress')"
              :value="upload.loaded"
              :max="upload.size"
            />
            <button
              v-if="upload.status === 'selected'"
              :aria-label="`${attachment('Upload')} ${upload.name}`"
              @click="workspace.writing.uploadAttachment(upload.key)"
            >
              {{ attachment("Upload") }}
            </button>
            <button
              v-if="
                ['uploaded', 'associated'].includes(upload.status) &&
                !workspace.writing.attachmentUnavailable(upload.key)
              "
              :aria-label="`${attachment('Insert')} ${upload.name}`"
              @click="workspace.writing.insertAttachment(upload.key)"
            >
              {{ attachment("Insert") }}
            </button>
          </li>
        </ul>
      </section>
      <p
        v-if="
          state.context.draft &&
          state.context.options.some((o) =>
            ['addfeed', 'adddynamic', 'adddynamic_doing'].includes(o.name),
          )
        "
      >
        {{ text.draftCreationInstructions }}
      </p>
      <p v-if="state.context.existingRedPacket">
        {{
          packetText(
            "Existing red packet: content edits do not change its conditions, top up, refund or re-fund it. Packet and credit outcomes require separate checking.",
          )
        }}
      </p>
      <section
        v-if="state.context.unappliedPacketOptions?.length"
        :aria-label="packetText('Unapplied packet settings')"
      >
        <h2>{{ packetText("Unapplied packet settings") }}</h2>
        <p>
          {{
            packetText(
              "These later local settings were not sent with the saved packet. They are retained for reference only; saving or publishing this draft will not apply them or fund another packet.",
            )
          }}
        </p>
        <dl>
          <template
            v-for="option in state.context.unappliedPacketOptions"
            :key="option.name"
          >
            <dt>{{ packetText(option.label) }}</dt>
            <dd>
              {{
                option.name === "hb_password"
                  ? packetText(
                      option.value ? "present (not displayed)" : "none",
                    )
                  : option.kind === "checkbox"
                    ? packetText(option.checked ? "Selected" : "Not selected")
                    : (option.choices.find(
                        (choice) => choice.value === option.value,
                      )?.label ?? option.value)
              }}
            </dd>
          </template>
        </dl>
      </section>
      <p v-for="hint in state.context.redPacket?.hints" :key="hint">
        {{ hint }}
      </p>
      <Teleport :to="optionsTarget ?? portal" :disabled="!ordinaryReply">
        <fieldset
          v-show="
            ordinaryReply
              ? optionsOpen
              : fullEditor ||
                toolsOpen ||
                detailsOpen ||
                state.validationIssues.some((issue) => issue.field === 'option')
          "
          ref="optionFields"
          :disabled="workspace.writing.replyBlocked.value"
        >
          <legend>{{ text.currentFormOptions }}</legend>
          <label v-for="option in currentOptions" :key="option.name">
            <template v-if="option.kind === 'checkbox'"
              ><input
                type="checkbox"
                v-bind="optionAttributes(option.name)"
                :aria-label="optionCaption(option as WritingOption)"
                :checked="option.checked"
                :value="option.value"
                :disabled="option.disabled"
                @change="updateOption(option as WritingOption, $event)"
              />{{ optionCaption(option as WritingOption) }}</template
            >
            <template v-else
              >{{ optionCaption(option as WritingOption)
              }}<select
                v-if="option.kind === 'select'"
                v-bind="optionAttributes(option.name)"
                :aria-label="optionCaption(option as WritingOption)"
                :value="option.value"
                :disabled="option.disabled"
                @change="updateOption(option as WritingOption, $event)"
              >
                <option
                  v-for="choice in option.choices"
                  :key="choice.value"
                  :value="choice.value"
                  :disabled="choice.disabled"
                >
                  {{ choice.label }}
                </option></select
              ><input
                v-else
                v-bind="optionAttributes(option.name)"
                :aria-label="optionCaption(option as WritingOption)"
                :value="option.value"
                :disabled="option.disabled"
                :maxlength="option.maxLength ?? undefined"
                :type="option.minimum !== undefined ? 'number' : 'text'"
                :min="option.minimum"
                :max="option.maximum"
                :step="option.step"
                @input="updateOption(option as WritingOption, $event)"
            /></template>
            <span
              v-if="optionIssue(option.name)"
              :id="optionErrorId(option.name)"
              role="alert"
              >{{
                validationText(
                  optionIssue(option.name)!,
                  workspace.preferences.state.value.language,
                )
              }}</span
            >
          </label>
        </fieldset>
      </Teleport>
    </div>
    <div
      v-if="!ordinaryReply && (!privateDock || !ownerState.privateReview)"
      class="composer-submit-row"
    >
      <span
        v-if="expanded && !publicCanvas && !privateDock"
        class="composer-help"
        >{{ text.writingShortcut }}</span
      >
      <button
        v-if="state.context && (!state.context.draft || publicCanvas)"
        class="primary-action"
        :aria-label="publicCanvas ? publicationReviewLabel : undefined"
        :disabled="
          workspace.writing.replyBlocked.value ||
          workspace.writing.replyPublicationBlocked.value ||
          state.preparing ||
          state.publishing
        "
        @click="requestReview(true)"
      >
        {{ publicCanvas ? text.reviewWriting : publicationReviewLabel }}
      </button>
      <button
        v-if="ownerState.context.action === 'private-message'"
        class="primary-action"
        :aria-label="privateReviewLabel"
        :disabled="
          ownerState.preparing || ownerState.publishing || ownerState.composing
        "
        @click="requestReview()"
      >
        {{ privateDock ? text.reviewWriting : privateReviewLabel }}
      </button>
    </div>
  </section>
</template>
