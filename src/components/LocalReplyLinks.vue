<script setup lang="ts">
import { computed } from "vue";
import { insert, strings } from "../layouts/strings";
import type { Preferences } from "../workspace/preferences";
import WorkspaceIcon from "./WorkspaceIcon.vue";

const props = defineProps<{
  replies: readonly { threadId: string; label: string }[];
  language: Preferences["language"];
  onBoard?: boolean;
}>();
const emit = defineEmits<{ resume: [threadId: string] }>();
const text = computed(() => strings(props.language));
const chooser = computed(() => props.onBoard && props.replies.length > 1);
</script>

<template>
  <section
    v-if="replies.length"
    class="local-reply-links"
    :aria-label="onBoard ? text.boardReplyDrafts : text.localReplyDrafts"
  >
    <h2 v-if="!onBoard">{{ text.localReplyDrafts }}</h2>
    <component :is="chooser ? 'details' : 'div'">
      <summary v-if="chooser">{{ text.chooseReplyDraft }}</summary>
      <button
        v-for="reply in replies"
        :key="reply.threadId"
        @click="emit('resume', reply.threadId)"
      >
        <WorkspaceIcon name="compose" />
        <span>{{ insert(text.resumeReplyIn, reply.label) }}</span>
      </button>
    </component>
  </section>
</template>
