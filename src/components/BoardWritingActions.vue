<script setup lang="ts">
import { computed, ref } from "vue";
import {
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuPortal,
  DropdownMenuContent,
  DropdownMenuItem,
} from "reka-ui";
import { strings, description } from "../layouts/strings";
import type { Workspace } from "../workspace";
import { favoriteText } from "./favorite-labels";
import WorkspaceIcon from "./WorkspaceIcon.vue";

const props = defineProps<{
  workspace: Workspace;
  portal: HTMLElement;
  boardId: string;
  boardPage?: "current" | "retained";
}>();
const language = computed(
  () => props.workspace.preferences.state.value.language,
);
const text = computed(() => strings(language.value));
const preparing = computed(() => props.workspace.writing.state.value.preparing);
const refreshDisabled = computed(
  () =>
    props.workspace.state.value.loading ||
    props.workspace.boardChecks.state.value.checking ||
    (props.boardPage === "retained" &&
      !props.workspace.boardChecks.canRefresh()),
);
const menuOpen = ref(false);
const menuTrigger = ref<InstanceType<typeof DropdownMenuTrigger> | null>(null);
const interactedOutside = ref(false);
function prepare(redPacket = false) {
  void props.workspace.writing.prepare(
    props.boardId,
    false,
    undefined,
    redPacket,
  );
}
</script>

<template>
  <div class="board-writing-actions">
    <button
      class="primary-action"
      :aria-label="text.newThread"
      :title="text.newThread"
      :disabled="preparing"
      @click="prepare()"
    >
      <WorkspaceIcon name="compose" /><span>{{ text.newThread }}</span>
    </button>
    <DropdownMenuRoot v-model:open="menuOpen" :modal="false">
      <DropdownMenuTrigger
        ref="menuTrigger"
        class="icon-button"
        :aria-label="text.boardActions"
        :title="text.boardActions"
      >
        <WorkspaceIcon name="more" />
      </DropdownMenuTrigger>
      <DropdownMenuPortal :to="portal">
        <DropdownMenuContent
          class="thread-options-menu board-actions-menu"
          :aria-label="text.boardActions"
          align="end"
          :side-offset="4"
          :collision-padding="12"
          @keydown.esc.stop="menuOpen = false"
          @interact-outside="interactedOutside = true"
          @close-auto-focus.prevent="
            () => {
              if (!interactedOutside)
                menuTrigger?.$el.focus({ preventScroll: true });
              interactedOutside = false;
            }
          "
        >
          <DropdownMenuItem
            v-if="boardPage"
            as-child
            :disabled="refreshDisabled"
            @select="workspace.refreshBoard()"
          >
            <button :disabled="refreshDisabled">
              {{ text.refreshBoardPage }}
            </button>
          </DropdownMenuItem>
          <DropdownMenuItem
            as-child
            :disabled="preparing"
            @select="prepare(true)"
          >
            <button :disabled="preparing">
              {{ description("New red packet", language) }}
            </button>
          </DropdownMenuItem>
          <DropdownMenuItem
            v-if="boardPage === 'current'"
            as-child
            :disabled="workspace.favorite.value.busy"
            @select="workspace.prepareFavorite('add', 'forum', boardId)"
          >
            <button :disabled="workspace.favorite.value.busy">
              {{ favoriteText("Save board", language) }}
            </button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  </div>
</template>
