<script setup lang="ts">
import { useId, type DeepReadonly } from "vue";
import type { PrivateConversation, ReadResult } from "../forum-client";
import ContentView from "./ContentView";
import WorkspaceIcon from "./WorkspaceIcon.vue";
import type { Preferences } from "../workspace/preferences";
import { strings, insert, description } from "../layouts/strings";
import { nativeDestination } from "../hosts/browser";
defineProps<{
  conversation: DeepReadonly<PrivateConversation>;
  language: Preferences["language"];
  loading: "earlier" | "later" | null;
  failure: DeepReadonly<ReadResult> | null;
  checking: boolean;
  automatic: boolean;
  paused: boolean;
  retryMinutes: number;
  checkedAt: number | null;
  refreshFailure: DeepReadonly<ReadResult> | null;
  arrivals: number;
}>();
const emit = defineEmits<{
  load: [direction: "earlier" | "later"];
  refresh: [];
  arrivals: [];
  automatic: [enabled: boolean];
  scroll: [event: Event];
}>();
const readEffects = useId();
const checkEffects = useId();
</script>
<template>
  <header
    class="conversation-heading private-conversation-heading"
    :class="{
      'private-history-has-boundaries':
        arrivals || conversation.earlier || conversation.later,
    }"
  >
    <h1
      :aria-label="
        insert(strings(language).privateConversation, conversation.peerName)
      "
    >
      {{ conversation.peerName }}
    </h1>
    <div class="private-history-actions">
      <button
        class="icon-button private-refresh"
        :aria-label="strings(language).refreshConversation"
        :title="
          checking
            ? strings(language).privateRefreshChecking
            : strings(language).refreshConversation
        "
        :aria-busy="checking"
        :aria-describedby="readEffects"
        :disabled="checking || loading !== null"
        @click="emit('refresh')"
      >
        <WorkspaceIcon name="refresh" />
      </button>
      <button v-if="arrivals" @click="emit('arrivals')">
        {{ insert(strings(language).newMessages, arrivals) }}
      </button>
      <button
        v-if="conversation.earlier"
        :aria-describedby="readEffects"
        :disabled="loading !== null"
        @click="emit('load', 'earlier')"
      >
        {{ strings(language).loadEarlierMessages }}</button
      ><button
        v-if="conversation.later"
        :aria-describedby="readEffects"
        :disabled="loading !== null"
        @click="emit('load', 'later')"
      >
        {{ strings(language).loadLaterMessages }}
      </button>
      <details :key="conversation.peerId" class="private-history-details">
        <summary :aria-label="strings(language).privateHistoryDetails">
          {{ strings(language).details }}
        </summary>
        <div class="private-history-detail-body">
          <p v-if="conversation.beginning && conversation.end">
            {{ strings(language).privateHistoryComplete }}
          </p>
          <p v-else>{{ strings(language).privateHistoryUnknown }}</p>
          <p>{{ strings(language).privateReadEffects }}</p>
          <label v-if="automatic || (conversation.end && !conversation.later)">
            <input
              type="checkbox"
              :aria-describedby="checkEffects"
              :checked="automatic"
              @change="
                emit('automatic', ($event.target as HTMLInputElement).checked)
              "
            />{{ strings(language).privateAutomaticChecks }}
          </label>
          <p :id="checkEffects">{{ strings(language).privateCheckEffects }}</p>
          <p v-if="!automatic">{{ strings(language).refreshManual }}</p>
          <p v-if="checkedAt">
            {{
              insert(
                strings(language).lastSuccessfulCheck,
                new Date(checkedAt).toLocaleString(language),
              )
            }}
          </p>
          <a :href="nativeDestination(conversation.url)">{{
            strings(language).native
          }}</a>
        </div>
      </details>
    </div>
    <p :id="readEffects">{{ strings(language).privateFetchEffects }}</p>
    <p v-if="checking" class="sr-only" role="status">
      {{ strings(language).privateRefreshChecking }}
    </p>
    <p v-if="refreshFailure || automatic" role="status">
      {{
        refreshFailure
          ? retryMinutes
            ? insert(strings(language).privateRefreshCooldown, retryMinutes)
            : strings(language).privateRefreshRetry
          : paused
            ? strings(language).refreshPaused
            : strings(language).refreshEnabled
      }}
    </p>
    <p v-if="refreshFailure && 'message' in refreshFailure" role="status">
      {{ description(refreshFailure.message, language) }}
    </p>
    <p v-if="failure && 'message' in failure" role="status">
      {{ description(failure.message, language) }}
    </p>
  </header>
  <section
    class="reading-pane pane private-reading-pane"
    data-scroll-pane="reading"
    :aria-label="
      insert(strings(language).privateConversation, conversation.peerName)
    "
    @scroll.passive="emit('scroll', $event)"
  >
    <p v-if="conversation.targetMissing" role="status">
      {{ strings(language).privateMissingTarget }}
    </p>
    <p v-if="conversation.empty">{{ conversation.empty }}</p>
    <article
      v-for="message in conversation.messages"
      :id="`pmlist_${message.id}`"
      :key="message.id"
      tabindex="-1"
      :data-targeted="conversation.target === message.id"
    >
      <header class="post-header">
        <span class="avatar" aria-hidden="true">{{
          Array.from(message.sender.trim())[0] ?? ""
        }}</span>
        <div class="post-identity">
          <strong class="post-author">{{ message.sender }}</strong>
          <div class="post-metadata">
            <time>{{ message.time }}</time>
          </div>
        </div>
        <a class="post-number" :href="message.url">#{{ message.id }}</a>
      </header>
      <ContentView
        :nodes="message.body"
        :language="language"
        :native-links="true"
      />
    </article>
  </section>
</template>
