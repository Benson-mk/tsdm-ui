<script setup lang="ts">
import { computed } from "vue";
import { insert, strings } from "../layouts/strings";
import type { Preferences } from "../workspace/preferences";
import WorkspaceIcon from "./WorkspaceIcon.vue";

const props = defineProps<{
  replies: readonly { threadId: string; label: string }[];
  language: Preferences["language"];
  groupOnBoard?: boolean;
}>();
const emit = defineEmits<{ resume: [threadId: string] }>();
const text = computed(() => strings(props.language));
const grouped = computed(() => props.groupOnBoard && props.replies.length > 1);
</script>
<template>
  <component
    :is="grouped ? 'details' : 'div'"
    v-if="replies.length"
    class="local-reply-links"
  >
    <summary v-if="grouped">
      {{ insert(text.replyDraftCount, String(replies.length)) }}
    </summary>
    <button
      v-for="reply in replies"
      :key="reply.threadId"
      @click="emit('resume', reply.threadId)"
    >
      <WorkspaceIcon name="compose" />
      <span>{{ insert(text.continueReplyIn, reply.label) }}</span>
    </button>
  </component>
</template>
