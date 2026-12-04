<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import WorkspaceLayout from "../WorkspaceLayout.vue";
import { strings } from "../strings";
import type { Workspace } from "../../workspace";
import { origin, type Operation } from "./fixture";

const props = defineProps<{
  workspace: Workspace;
  portal: HTMLElement;
  operations: Operation[];
}>();
const layouts = ["index", "split", "focus"] as const;
type Layout = (typeof layouts)[number];
const labels = {
  en: {
    title: "Prototype layout",
    index: "Board index",
    split: "Latest replies",
    focus: "Reading focus",
    inspect: "Inspect prototype operations",
  },
  "zh-CN": {
    title: "原型布局",
    index: "版块主题列表",
    split: "最新回复",
    focus: "专注阅读",
    inspect: "查看原型操作记录",
  },
  "zh-TW": {
    title: "原型版面",
    index: "版面主題列表",
    split: "最新回覆",
    focus: "專注閱讀",
    inspect: "檢視原型操作紀錄",
  },
};
const language = computed(
  () => props.workspace.preferences.state.value.language,
);
const text = computed(() => strings(language.value));
const label = computed(() => labels[language.value]);
function layoutFromURL(): Layout {
  const key = new URL(location.href).searchParams.get("variant");
  return layouts.find((layout) => layout === key) ?? "index";
}
const variant = ref(layoutFromURL());
const ledger = ref("");
function selectLayout(layout: Layout, close: () => void) {
  variant.value = layout;
  const url = new URL(location.href);
  url.searchParams.set("variant", layout);
  history.replaceState(history.state, "", url);
  close();
}
function inspect(event: Event) {
  if (
    !(event.currentTarget instanceof HTMLDetailsElement) ||
    !event.currentTarget.open
  )
    return;
  const state = props.workspace.state.value;
  ledger.value = JSON.stringify(
    {
      layout: variant.value,
      destination: state.destination,
      selected: state.selection,
      writer: props.workspace.writing.state.value.context?.action ?? null,
      operations: props.operations,
    },
    null,
    2,
  );
}
function restoreLayout() {
  variant.value = layoutFromURL();
}
onMounted(() => window.addEventListener("popstate", restoreLayout));
onUnmounted(() => window.removeEventListener("popstate", restoreLayout));
</script>
<template>
  <WorkspaceLayout
    :workspace="workspace"
    :portal="portal"
    :forum-origin="origin"
    :board-layout="variant"
  >
    <template #destination-tools="{ close }">
      <details class="preview-layout">
        <summary>{{ label.title }}</summary>
        <div class="preview-options">
          <button
            v-for="layout in layouts"
            :key="layout"
            :aria-pressed="variant === layout"
            @click="selectLayout(layout, close)"
          >
            {{ label[layout] }}
          </button>
        </div>
        <details class="preview-inspection" @toggle="inspect">
          <summary>{{ label.inspect }}</summary>
          <pre tabindex="0">{{ ledger }}</pre>
        </details>
      </details>
    </template>
    <template #idle-reader="{ board }">
      <section
        v-if="board?.threads.some((row) => row.lastPost)"
        class="latest-index"
      >
        <h2>{{ text.latestByThread }}</h2>
        <div
          v-for="row in board.threads.filter((item) => item.lastPost)"
          :key="row.rowId"
          :data-thread-id="row.id"
        >
          <a :href="row.lastPost!.url">{{ row.label }}</a>
          <span>{{
            [row.latestReply?.author, row.latestReply?.time]
              .filter(Boolean)
              .join(" · ")
          }}</span>
        </div>
      </section>
      <p v-else>{{ text.chooseThreadContext }}</p>
    </template>
  </WorkspaceLayout>
</template>
