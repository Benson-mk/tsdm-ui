<script setup lang="ts">
import { privateWritingText } from "./private-writing-text";
import { computed, type DeepReadonly } from "vue";
import type { PreparedWriting, PreparedPrivateWriting } from "../forum-client";
import type { Preferences } from "../workspace/preferences";
import { strings, insert } from "../layouts/strings";
import type { CategoryRole } from "../layouts/board-groups";
import { addressedPostURL } from "./writing-target";
const props = defineProps<{
  writing: DeepReadonly<PreparedWriting | PreparedPrivateWriting>;
  currentActor?: DeepReadonly<import("../forum-client").Account> | undefined;
  language: Preferences["language"];
  review?: boolean;
  compact?: boolean;
  boardInHeading?: boolean;
  plainTarget?: boolean;
  category?: CategoryRole;
}>();
const text = computed(() => strings(props.language));
const actor = computed(() => props.currentActor ?? props.writing.account);
const threadId = computed(() =>
  props.writing.action === "private-message"
    ? undefined
    : ((props.boardInHeading ? props.writing.draft?.threadId : undefined) ??
      props.writing.replyTarget?.threadId ??
      props.writing.editTarget?.threadId),
);
const addressedURL = computed(() =>
  props.writing.action !== "private-message" && !props.plainTarget
    ? addressedPostURL(props.writing)
    : null,
);
const addressedLabel = computed(() => {
  if (props.writing.action === "private-message") return "";
  const target = props.writing.replyTarget;
  if (!target?.postId) return "";
  return props.review
    ? `${target.author} · ${text.value.post} ${target.postId}`
    : insert(text.value.addressedTo, target.author).replace(
        "{post}",
        target.postId,
      );
});
const action = computed(() =>
  props.writing.action === "private-message"
    ? privateWritingText("Private message", props.language)
    : props.writing.action === "edit-post"
      ? insert(text.value.editPost, props.writing.editTarget?.postId ?? "")
      : props.writing.replyTarget?.postId
        ? text.value.quickQuote
        : props.writing.replyTarget
          ? text.value.replyToThread
          : props.writing.draft
            ? insert(text.value.draftIn, props.writing.board.label)
            : text.value.newThread,
);
</script>
<template>
  <div
    class="writing-destination"
    :class="{ 'writing-destination-compact': compact }"
    :data-category="compact ? category : undefined"
    role="group"
    :aria-label="review ? text.reviewDestination : text.writingDestination"
  >
    <p :class="{ 'sr-only': compact }">
      <strong>{{ action }}</strong> ·
      <template v-if="actor.kind === 'member'"
        >{{ insert(text.writingAs, actor.name) }} ({{ actor.id }})</template
      >
      <template v-else>{{ text.checkWriting }}</template>
    </p>
    <p v-if="writing.action === 'private-message'">
      {{
        privateWritingText("To {value}", language).replace(
          "{value}",
          writing.recipient.name,
        )
      }}
      ({{ writing.recipient.id }})
    </p>
    <template v-else>
      <p>
        <template v-if="!boardInHeading">
          <span
            v-if="category"
            class="category-label"
            :data-category="category"
            >{{ writing.board.label }}</span
          >
          <template v-else>{{ writing.board.label }}</template>
          ·
        </template>
        {{ insert(text.writingBoard, writing.board.id)
        }}<template v-if="threadId">
          · {{ insert(text.writingThread, threadId) }}</template
        >
      </p>
      <p v-if="writing.replyTarget?.postId">
        <a v-if="addressedURL" :href="addressedURL">{{ addressedLabel }}</a>
        <template v-else>{{ addressedLabel }}</template>
      </p>
      <p v-if="writing.replyTarget?.postId && !review && !compact">
        {{ text.addressedExplanation }}
      </p>
      <p v-else-if="writing.replyTarget && !compact">
        {{ text.replyDeliveryUnknown }}
      </p>
    </template>
  </div>
</template>
