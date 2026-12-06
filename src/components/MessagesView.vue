<script setup lang="ts">
import { computed, useId, type DeepReadonly } from "vue";
import type { Messages } from "../forum-client";
import type { Preferences } from "../workspace/preferences";
import { strings, insert } from "../layouts/strings";
import { nativeDestination } from "../hosts/browser";
import DestinationLoadStatus from "./DestinationLoadStatus.vue";
import WorkspaceIcon from "./WorkspaceIcon.vue";
const props = defineProps<{
  messages: DeepReadonly<Messages> | null;
  loading: boolean;
  pending: boolean;
  failed: boolean;
  selected?: string | null;
  language: Preferences["language"];
}>();
const text = computed(() => strings(props.language));
const emit = defineEmits<{ load: [] }>();
const listEffects = useId();
const conversationEffects = useId();
</script>
<template>
  <section
    class="overview pane messages-pane"
    data-scroll-pane="overview"
    :aria-label="text.messages"
  >
    <div class="personal-heading">
      <h1>{{ text.messages }}</h1>
      <button
        class="list-load"
        :aria-describedby="listEffects"
        :disabled="loading"
        @click="emit('load')"
      >
        <WorkspaceIcon :name="messages ? 'refresh' : 'messages'" />
        {{ messages ? text.refreshMessages : text.loadMessages }}
      </button>
    </div>
    <p :id="listEffects" class="effect-note">{{ text.messageListEffect }}</p>
    <DestinationLoadStatus
      :loaded="messages !== null"
      :empty="messages?.peers.length === 0"
      :pending="pending"
      :failed="failed"
      quiet-success
      :language="language"
    />
    <template v-if="messages">
      <p v-if="messages.empty">{{ messages.empty }}</p>
      <p
        v-if="messages.peers.length"
        :id="conversationEffects"
        class="effect-note"
      >
        {{ text.peerOpenEffect }}
      </p>
      <article
        v-for="peer in messages.peers"
        :id="`peer-${peer.peerId}`"
        :key="peer.id"
        :data-peer-id="peer.peerId"
        tabindex="-1"
        class="peer-row"
      >
        <a
          class="peer-open"
          :href="peer.url"
          :aria-current="selected === peer.peerId ? 'true' : undefined"
          :aria-label="insert(text.readPrivateConversation, peer.name)"
          :aria-describedby="
            peer.unread
              ? `${conversationEffects} peer-unread-${peer.id}`
              : conversationEffects
          "
        >
          <span class="peer-initial" aria-hidden="true">{{
            Array.from(peer.name)[0]
          }}</span>
          <h2>
            {{ peer.name }}
          </h2>
          <time>{{ peer.time }}</time>
          <small
            v-if="peer.unread"
            :id="`peer-unread-${peer.id}`"
            class="peer-unread"
            >{{ text.messagesUnread }}</small
          >
          <span class="peer-excerpt" aria-hidden="true">{{
            peer.preview
          }}</span>
        </a>
        <details class="peer-details">
          <summary :aria-label="insert(text.peerDetails, peer.name)">
            {{ text.details }}
          </summary>
          <p>{{ peer.preview }}</p>
          <a
            :href="nativeDestination(peer.url)"
            :aria-describedby="conversationEffects"
            >{{ insert(text.messagesPeerNative, peer.name) }}</a
          >
        </details>
      </article>
      <nav v-if="messages.pages.links.length" :aria-label="text.messagesPages">
        <a
          v-for="link in messages.pages.links"
          :key="link.url"
          :href="link.url"
          :aria-describedby="listEffects"
          >{{ link.label }}</a
        >
      </nav>
    </template>
    <details class="destination-details">
      <summary>{{ text.messagesHeading }} · {{ text.details }}</summary>
      <p>{{ text.messagesEffects }}</p>
      <p>{{ text.messagesNativeHistory }}</p>
      <a
        :href="
          nativeDestination(
            messages?.url ?? 'https://www.tsdm39.com/home.php?mod=space&do=pm',
          )
        "
        :aria-describedby="listEffects"
        >{{ text.native }}</a
      >
    </details>
  </section>
</template>
