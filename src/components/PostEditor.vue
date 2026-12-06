<script setup lang="ts">
import WorkspaceIcon from "./WorkspaceIcon.vue";
import ReplyToolbarPopover from "./ReplyToolbarPopover.vue";
import { ToolbarRoot, ToolbarButton } from "reka-ui";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue";
import {
  DOMSerializer,
  type DOMOutputSpec,
  type Node as PMNode,
} from "prosemirror-model";
import { EditorView } from "prosemirror-view";
import { baseKeymap } from "prosemirror-commands";
import { keydownHandler } from "prosemirror-keymap";
import type { Workspace } from "../workspace";
import { clipboardText } from "../editor/model.js";
import { editorNode, editorMark } from "./editor-dom";
import { editorTableProps, type EditorSnapshot } from "../editor/session.js";
import { Plugin } from "prosemirror-state";
import { CellSelection } from "prosemirror-tables";
import { validationText } from "./validation-text";
import { privateWritingText } from "./private-writing-text";
import { editorText } from "./editor-strings";
import { strings } from "../layouts/strings";
const props = defineProps<{
  workspace: Workspace;
  expanded: boolean;
  plain?: boolean;
  reply?: boolean;
  toolsOpen?: boolean;
  portal?: HTMLElement;
}>();
const writing = props.workspace.writing;
const session = writing.editor();
const blocked = writing.replyBlocked;
watch(blocked, () => view?.setProps({ editable: () => !blocked.value }));
const state = shallowRef<EditorSnapshot>(session.state);
const text = computed(() =>
  strings(props.workspace.preferences.state.value.language),
);
const replyPlaceholder = computed(() =>
  writing.state.value.context?.replyTarget?.postId
    ? text.value.quickQuote
    : text.value.replyToThread,
);
const source = ref<HTMLTextAreaElement | null>(null);
const controls = ref<HTMLElement | null>(null);
const replyField = ref<HTMLElement | null>(null);
const sourceError = ref<HTMLParagraphElement | null>(null);
const sourceIssue = computed(() =>
  writing.state.value.validationIssues.find(
    (issue) => issue.field === "source",
  ),
);
const inputDescription = computed(() =>
  [
    props.reply ? "reply-shortcut" : "",
    sourceIssue.value ? "writing-source-error" : "",
  ]
    .filter(Boolean)
    .join(" "),
);
function editorAttributes() {
  return {
    role: "textbox",
    "aria-label": t("Visual post content"),
    "aria-multiline": "true",
    ...(props.reply ? { "data-placeholder": replyPlaceholder.value } : {}),
    ...(inputDescription.value
      ? { "aria-describedby": inputDescription.value }
      : {}),
    ...(sourceIssue.value ? { "aria-invalid": "true" } : {}),
  };
}
watch([() => writing.state.value.validationIssues, replyPlaceholder], () =>
  view?.setProps({ attributes: editorAttributes() }),
);
const mount = ref<HTMLDivElement | null>(null);
let view: EditorView | null = null;
let unsubscribe = () => {};
let replyFieldObserver: ResizeObserver | undefined;
const t = (value: string) =>
  editorText(value, props.workspace.preferences.state.value.language);
const nextMode = computed(() =>
  state.value.mode === "visual" ? "source" : "visual",
);
const modeSwitchLabel = computed(() =>
  t(
    nextMode.value === "source"
      ? "Switch to source editor"
      : "Switch to visual editor",
  ),
);
const shortcutHint = computed(() => t("Enter: new line · Ctrl/⌘+Enter: send"));
const inputMessage = ref("");
const argument = ref("");
const activeTool = ref<string | null>(null);
const mentionQuery = ref("");
const rows = ref(2);
const columns = ref(2);
const tableOperation = ref("rowAfter");
const tableOperations = [
  ["rowBefore", "Add row before"],
  ["rowAfter", "Add row after"],
  ["rowDelete", "Delete row"],
  ["columnBefore", "Add column before"],
  ["columnAfter", "Add column after"],
  ["columnDelete", "Delete column"],
  ["selectRow", "Select row"],
  ["selectColumn", "Select column"],
  ["selectTable", "Select table"],
  ["mergeCells", "Merge cells"],
  ["splitCell", "Split cell"],
  ["tableDelete", "Delete table"],
];
function tableAction(insert = false) {
  if (state.value.composing) return;
  if (state.value.mode !== "visual") session.setMode("visual");
  const name = tableOperation.value;
  const applied = insert
    ? session.command("table", {
        rows: Number(rows.value),
        columns: Number(columns.value),
      })
    : name.startsWith("select")
      ? session.command("tableSelect", { kind: name.slice(6).toLowerCase() })
      : session.command(name);
  inputMessage.value = applied
    ? ""
    : "Select a table cell or a rectangular group of cells for this operation.";
  focus();
}
const commonTools = [
  ["b", "Bold"],
  ["i", "Italic"],
  ["u", "Underline"],
  ["s", "Strike"],
  ["ul", "Unordered list"],
  ["ol", "Ordered list"],
  ["code", "Code"],
] as const;
const advancedGroups = [
  {
    name: "Text appearance",
    tools: [
      ["font", "Font"],
      ["size", "Size"],
      ["color", "Color"],
      ["sub", "Subscript"],
      ["sup", "Superscript"],
      ["align", "Alignment"],
      ["indent", "Indent"],
      ["listIndent", "Indent list"],
      ["outdent", "Outdent list"],
    ],
  },
  {
    name: "Links and media",
    tools: [
      ["url", "Link URL"],
      ["email", "Email"],
      ["img", "Image URL"],
      ["emoticon", "Emoticon code"],
    ],
  },
  {
    name: "Quotes and hidden content",
    tools: [
      ["quote", "Named quote"],
      ["spoiler", "Spoiler"],
      ["hide", "Reply-to-view hidden block"],
      ["unwrap", "Unwrap block"],
    ],
  },
];
const replyGroups = [
  {
    name: "Text formatting",
    icon: "b",
    tools: [
      ...commonTools.slice(0, 4),
      ...advancedGroups[0]!.tools.slice(0, 5),
    ],
  },
  {
    name: "Paragraph",
    icon: "ul",
    tools: [
      commonTools[4],
      commonTools[5],
      ...advancedGroups[0]!.tools.slice(5),
    ],
  },
  {
    name: "Insert",
    icon: "plus",
    tools: [
      ...advancedGroups[1]!.tools,
      ...advancedGroups[2]!.tools,
      commonTools[6],
    ],
  },
] as const;
function replyTool(name: string, close: (restore?: boolean) => void) {
  if (state.value.composing) return;
  if (parameterized.includes(name)) {
    chooseTool(name);
    void nextTick(() =>
      props.portal
        ?.querySelector<HTMLInputElement>("[data-tool-argument]")
        ?.focus(),
    );
  } else {
    close(false);
    chooseTool(name);
  }
}
function parameterEnter(
  event: KeyboardEvent,
  close: (restore?: boolean) => void,
) {
  if (
    event.isComposing ||
    event.keyCode === 229 ||
    state.value.composing ||
    !activeTool.value
  )
    return;
  event.preventDefault();
  close(false);
  apply(activeTool.value);
}
const parameterized = [
  "font",
  "size",
  "color",
  "align",
  "url",
  "email",
  "img",
  "emoticon",
  "quote",
  "spoiler",
];
function chooseTool(name: string) {
  if (state.value.composing) return;
  if (parameterized.includes(name)) {
    if (activeTool.value !== name) argument.value = "";
    activeTool.value = name;
  } else {
    activeTool.value = null;
    apply(name);
  }
}
function focus(automaticEntry = false, showValidation = false) {
  const contextId = writing.state.value.context?.id;
  void nextTick(() => {
    if (
      !writing.state.value.visible ||
      writing.state.value.context?.id !== contextId ||
      (automaticEntry && writing.state.value.preparing) ||
      writing.state.value.composing
    )
      return;
    if (state.value.mode === "visual") {
      view?.focus();
      view?.dom.scrollIntoView({ block: "nearest" });
    } else {
      source.value?.focus();
      const range = session.sourceSelection;
      source.value?.setSelectionRange(range.from, range.to, range.direction);
      source.value?.scrollIntoView({ block: "nearest" });
    }
    if (showValidation) sourceError.value?.scrollIntoView({ block: "nearest" });
  });
}
function focusTools() {
  void nextTick(() =>
    controls.value
      ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
      ?.focus(),
  );
}
defineExpose({
  focus,
  focusTools,
  editorMode: computed(() => state.value.mode),
});
watch(
  () => writing.state.value.visible,
  (visible) => {
    if (visible) focus(true);
  },
);
function mode(value: "source" | "visual") {
  if (writing.deferViewChange(() => mode(value))) return;
  session.setMode(value);
  focus();
}
function selected() {
  const el = source.value;
  if (el) {
    session.setSourceSelection(
      el.selectionStart,
      el.selectionEnd,
      el.selectionDirection,
    );
    writing.edit({
      selection: {
        start: el.selectionStart,
        end: el.selectionEnd,
        direction: el.selectionDirection,
      },
    });
  }
}
function input(event: Event) {
  const el = event.target as HTMLTextAreaElement;
  session.updateSource({
    value: el.value,
    selection: {
      from: el.selectionStart,
      to: el.selectionEnd,
      direction: el.selectionDirection,
    },
  });
}
function travel(direction: "undo" | "redo") {
  session[direction]();
  focus();
}
function apply(name: string) {
  if (state.value.composing) return;
  if (state.value.mode !== "visual") session.setMode("visual");
  const value = argument.value;
  if (["ul", "ol"].includes(name))
    session.command("list", { ordered: name === "ol" });
  else if (name === "listIndent" || name === "outdent")
    session.command(name === "listIndent" ? "listIndent" : "listOutdent");
  else if (name === "indent") session.command("section", { kind: "indent" });
  else if (name === "quote") session.command("quote", { author: value });
  else if (name === "spoiler")
    session.command("section", {
      kind: "spoiler",
      value: value || t("Spoiler"),
    });
  else if (name === "hide") session.command("section", { kind: "hide" });
  else if (name === "unwrap") session.command("lift");
  else if (name === "code") session.command("code");
  else if (name === "align")
    session.command("section", { kind: "align", value });
  else if (name === "img")
    session.command("reference", { kind: "img", body: value });
  else if (name === "emoticon") session.command("emoticon", { code: value });
  else
    session.command("format", {
      tag: name,
      ...(["font", "size", "color", "url", "email"].includes(name)
        ? { value }
        : {}),
    });
  focus();
}
function replyShortcut(event: KeyboardEvent): boolean {
  if (
    !props.reply ||
    event.key !== "Enter" ||
    event.defaultPrevented ||
    event.altKey ||
    event.isComposing ||
    event.keyCode === 229 ||
    state.value.composing ||
    writing.state.value.composing
  )
    return false;
  const modified = event.ctrlKey || event.metaKey;
  const send = modified && !event.shiftKey;
  const newline = state.value.mode === "visual" && !modified;
  if (!send && !newline) return false;
  event.preventDefault();
  event.stopPropagation();
  if (!blocked.value) {
    if (newline) session.command("paste", { text: "\n" });
    else if (!event.repeat) void writing.sendReply();
  }
  return true;
}
function composition(value: boolean) {
  if (value) {
    session.setComposing(true);
    writing.startComposition();
  } else
    setTimeout(() => {
      session.setComposing(false);
      writing.endComposition();
    }, 30);
}
function interpret() {
  writing.interpretEditorSource();
}
const renderNode = (node: PMNode) =>
  editorNode(node, {
    hide: t("Reply-to-view hidden block"),
    spoiler: t("Spoiler"),
  });
function observeReplyField(field: HTMLElement, dock: HTMLElement) {
  const root = field.getRootNode() as ShadowRoot;
  replyFieldObserver = new ResizeObserver(() => {
    const active = root.activeElement;
    if (!active || (active !== view?.dom && active !== source.value)) return;
    const frame = dock.getBoundingClientRect();
    const outline = field.getBoundingClientRect();
    if (outline.height > frame.height) return;
    // Keep the focused field visible while its contents wrap or the dock shrinks.
    if (outline.bottom > frame.bottom)
      dock.scrollTop += Math.ceil(outline.bottom - frame.bottom);
    else if (outline.top < frame.top)
      dock.scrollTop -= Math.ceil(frame.top - outline.top);
  });
  replyFieldObserver.observe(field);
  replyFieldObserver.observe(dock);
}
onMounted(() => {
  if (!mount.value) return;
  const nodes = Object.fromEntries(
    Object.keys(session.pmState.schema.nodes)
      .filter((name) => name !== "text" && name !== "doc")
      .map((name) => [name, renderNode]),
  );
  view = new EditorView(mount.value, {
    editable: () => !blocked.value,
    state: session.pmState,
    plugins: [
      new Plugin({
        props: {
          ...editorTableProps,
          // A table drag may retain its cell selection; ordinary text always uses
          // the browser's native caret, including after source/visual switching.
          createSelectionBetween(editor, anchor, head) {
            return editor.state.selection instanceof CellSelection
              ? (editorTableProps.createSelectionBetween?.call(
                  this,
                  editor,
                  anchor,
                  head,
                ) ?? null)
              : null;
          },
        },
      }),
    ],
    attributes: editorAttributes(),
    nodeViews: nodes,
    markViews: { format: editorMark, literal: editorMark },
    dispatchTransaction: (transaction) => {
      if (blocked.value && transaction.docChanged) return;
      session.dispatch(transaction);
    },
    handleKeyDown: (editor, event) => {
      // ProseMirror handles active native composition before this callback.
      // Its base Enter must not add a paragraph for a confirmation key that
      // arrives just after compositionend, while our composition guard remains.
      if (
        props.reply &&
        event.key === "Enter" &&
        (event.isComposing ||
          event.keyCode === 229 ||
          state.value.composing ||
          writing.state.value.composing)
      )
        return true;
      if (replyShortcut(event)) return true;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        travel(event.shiftKey ? "redo" : "undo");
        return true;
      }
      if (
        event.key === "Tab" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !state.value.composing &&
        session.command("nextCell", { direction: event.shiftKey ? -1 : 1 })
      )
        return true;
      return keydownHandler(baseKeymap)(editor, event);
    },
    handlePaste: (_view, event) => {
      event.preventDefault();
      if (!event.clipboardData?.types.includes("text/plain")) {
        inputMessage.value =
          "Paste plain text or insert an image URL. Your selection is retained.";
        return true;
      }
      inputMessage.value = "";
      session.command("paste", {
        text: event.clipboardData.getData("text/plain"),
      });
      return true;
    },
    clipboardTextSerializer: clipboardText,
    clipboardSerializer: new DOMSerializer(
      Object.fromEntries(
        Object.keys(session.pmState.schema.nodes)
          .filter((name) => name !== "doc" && name !== "text")
          .map((name) => [name, (node) => renderNode(node) as DOMOutputSpec]),
      ),
      {
        format: (mark) => editorMark(mark) as DOMOutputSpec,
        literal: (mark) => editorMark(mark) as DOMOutputSpec,
      },
    ),
    handleDOMEvents: {
      compositionstart: (_view, event) => {
        event.stopPropagation();
        composition(true);
        return false;
      },
      compositionend: (_view, event) => {
        event.stopPropagation();
        composition(false);
        return false;
      },
    },
  });
  unsubscribe = session.subscribe((snapshot) => {
    state.value = snapshot;
    if (view && view.state !== session.pmState)
      view.updateState(session.pmState);
  });
  const field = replyField.value;
  const dock = field?.closest<HTMLElement>(".writing-content");
  if (props.reply && field && dock) observeReplyField(field, dock);
  focus(true);
});
watch(
  () => props.workspace.preferences.state.value.language,
  () => {
    view?.setProps({
      attributes: editorAttributes(),
    });
    // Refresh only presentation attributes: keep editable DOM and native selection.
    for (const section of view?.dom.querySelectorAll<HTMLElement>(
      "[data-editor-section]",
    ) ?? []) {
      const title = section.dataset.editorTitle;
      const label =
        t(
          section.dataset.editorSection === "hide"
            ? "Reply-to-view hidden block"
            : "Spoiler",
        ) + (title ? `: ${title}` : "");
      section.dataset.editorLabel = label;
      section.setAttribute("aria-label", label);
    }
  },
);
watch(
  () => writing.state.value.context?.source,
  (value) => {
    if (value !== undefined && value !== session.state.source)
      session.replaceSource(value);
  },
);
onBeforeUnmount(() => {
  replyFieldObserver?.disconnect();
  unsubscribe();
  view?.destroy();
  view = null;
});
// The session belongs to workspace writing; disposing this view never disposes it.
</script>
<template>
  <div class="post-editor">
    <div
      v-show="expanded || toolsOpen"
      ref="controls"
      class="editor-controls"
      :class="{ 'reply-icon-tools': reply && expanded }"
    >
      <ToolbarRoot
        v-if="reply && portal"
        class="reply-editing-toolbar"
        :aria-label="t('Reply editing')"
        loop
      >
        <ToolbarButton
          :disabled="state.composing"
          :aria-label="modeSwitchLabel"
          :title="modeSwitchLabel"
          @mousedown.prevent
          @click="mode(nextMode)"
          ><WorkspaceIcon :name="state.mode"
        /></ToolbarButton>
        <ToolbarButton
          :disabled="!state.canUndo || state.composing"
          :aria-label="t('Undo')"
          :title="t('Undo')"
          @mousedown.prevent
          @click="travel('undo')"
          ><WorkspaceIcon name="undo"
        /></ToolbarButton>
        <ToolbarButton
          :disabled="!state.canRedo || state.composing"
          :aria-label="t('Redo')"
          :title="t('Redo')"
          @mousedown.prevent
          @click="travel('redo')"
          ><WorkspaceIcon name="redo"
        /></ToolbarButton>
        <ReplyToolbarPopover
          v-for="group in replyGroups"
          :key="group.name"
          :label="t(group.name)"
          :icon="group.icon"
          :portal="portal"
          :disabled="blocked || state.composing"
        >
          <template #default="{ close }">
            <div class="reply-toolbar-commands">
              <button
                v-for="item in group.tools"
                :key="item[0]"
                :aria-expanded="
                  parameterized.includes(item[0]!)
                    ? activeTool === item[0]
                    : undefined
                "
                @mousedown.prevent
                @click="replyTool(item[0]!, close)"
              >
                {{ t(item[1]!) }}
              </button>
            </div>
            <div
              v-if="
                activeTool &&
                group.tools.some((item) => item[0] === activeTool) &&
                parameterized.includes(activeTool)
              "
              class="editor-tool-argument"
            >
              <label
                >{{
                  t(
                    group.tools.find((item) => item[0] === activeTool)?.[1] ??
                      "",
                  )
                }}<input
                  v-model="argument"
                  data-tool-argument
                  @keydown.enter="parameterEnter($event, close)"
              /></label>
              <button
                @mousedown.prevent
                @click="
                  close(false);
                  apply(activeTool!);
                "
              >
                {{ t("Apply") }}
                {{
                  t(
                    group.tools.find((item) => item[0] === activeTool)?.[1] ??
                      "",
                  )
                }}
              </button>
            </div>
          </template>
        </ReplyToolbarPopover>
        <ReplyToolbarPopover
          :label="t('Table')"
          icon="table"
          :portal="portal"
          :disabled="blocked || state.composing"
          ><template #default="{ close }">
            <fieldset
              class="editor-tools"
              :disabled="blocked || state.composing"
            >
              <legend>{{ t("Table") }}</legend>
              <label
                >{{ t("Table rows")
                }}<input v-model="rows" type="number" min="1" max="20"
              /></label>
              <label
                >{{ t("Table columns")
                }}<input v-model="columns" type="number" min="1" max="20"
              /></label>
              <button
                @mousedown.prevent
                @click="
                  close(false);
                  tableAction(true);
                "
              >
                {{ t("Insert table") }}
              </button>
              <label
                >{{ t("Table operation")
                }}<select
                  v-model="tableOperation"
                  :aria-label="t('Table operation')"
                >
                  <option
                    v-for="item in tableOperations"
                    :key="item[0]"
                    :value="item[0]"
                  >
                    {{ t(item[1] ?? "") }}
                  </option>
                </select></label
              >
              <button
                @mousedown.prevent
                @click="
                  close(false);
                  tableAction();
                "
              >
                {{ t("Apply table operation") }}
              </button>
            </fieldset>
          </template></ReplyToolbarPopover
        >
        <ReplyToolbarPopover
          :label="text.mentions"
          icon="mention"
          :portal="portal"
          :disabled="blocked || state.composing"
          ><template #default="{ close }">
            <fieldset class="editor-tools" :disabled="blocked">
              <legend>{{ text.mentions }}</legend>
              <label
                >{{ text.findMentionPerson }}<input v-model="mentionQuery"
              /></label>
              <button
                :disabled="
                  writing.state.value.findingMention ||
                  writing.state.value.publishing
                "
                @click="writing.searchMention(mentionQuery)"
              >
                {{ text.findMention }}
              </button>
              <button
                v-for="person in writing.state.value.mentionPeople"
                :key="person.id"
                @click="
                  close(false);
                  writing.insertMention(person.id);
                  focus();
                "
              >
                {{
                  text.mentionPerson
                    .replace("{value}", person.name)
                    .replace("{id}", person.id)
                }}
              </button>
            </fieldset>
          </template></ReplyToolbarPopover
        >
        <slot name="tools" />
      </ToolbarRoot>
      <template v-else>
        <div class="writing-actions">
          <button
            v-if="!plain"
            :aria-label="t('Visual editor')"
            :title="t('Visual editor')"
            :aria-pressed="state.mode === 'visual'"
            @click="mode('visual')"
          >
            <WorkspaceIcon v-if="reply && expanded" name="visual" />
            <template v-else>{{ t("Visual editor") }}</template>
          </button>
          <button
            v-if="!plain"
            :aria-label="t('Source editor')"
            :title="t('Source editor')"
            :aria-pressed="state.mode === 'source'"
            @click="mode('source')"
          >
            <WorkspaceIcon v-if="reply && expanded" name="source" />
            <template v-else>{{ t("Source editor") }}</template>
          </button>
          <button
            :aria-label="t('Undo')"
            :title="t('Undo')"
            :disabled="!state.canUndo || state.composing"
            @click="travel('undo')"
          >
            <WorkspaceIcon v-if="reply && expanded" name="undo" />
            <template v-else>{{ t("Undo") }}</template>
          </button>
          <button
            :aria-label="t('Redo')"
            :title="t('Redo')"
            :disabled="!state.canRedo || state.composing"
            @click="travel('redo')"
          >
            <WorkspaceIcon v-if="reply && expanded" name="redo" />
            <template v-else>{{ t("Redo") }}</template>
          </button>
        </div>
        <div
          v-if="!plain"
          class="editor-tools common-formatting"
          role="group"
          :aria-label="t('Common formatting')"
        >
          <button
            v-for="item in commonTools"
            :key="item[0]"
            :aria-label="t(item[1])"
            :title="t(item[1])"
            :disabled="blocked || state.composing"
            @mousedown.prevent
            @click="chooseTool(item[0]!)"
          >
            <WorkspaceIcon v-if="reply && expanded" :name="item[0]" />
            <template v-else>{{ t(item[1]!) }}</template>
          </button>
        </div>
        <details v-if="!plain" class="advanced-authoring">
          <summary>{{ t("Advanced authoring tools") }}</summary>
          <fieldset
            v-for="group in advancedGroups"
            :key="group.name"
            class="editor-tools"
            :disabled="blocked || state.composing"
          >
            <legend>{{ t(group.name) }}</legend>
            <button
              v-for="item in group.tools"
              :key="item[0]"
              :aria-expanded="
                parameterized.includes(item[0]!)
                  ? activeTool === item[0]
                  : undefined
              "
              @mousedown.prevent
              @click="chooseTool(item[0]!)"
            >
              {{ t(item[1]!) }}
            </button>
            <div
              v-if="
                activeTool &&
                group.tools.some((item) => item[0] === activeTool) &&
                parameterized.includes(activeTool)
              "
              class="editor-tool-argument"
            >
              <label
                >{{
                  t(
                    group.tools.find((item) => item[0] === activeTool)?.[1] ??
                      "",
                  )
                }}<input v-model="argument"
              /></label>
              <button @mousedown.prevent @click="apply(activeTool)">
                {{ t("Apply") }}
                {{
                  t(
                    group.tools.find((item) => item[0] === activeTool)?.[1] ??
                      "",
                  )
                }}
              </button>
            </div>
          </fieldset>
          <fieldset class="editor-tools" :disabled="blocked || state.composing">
            <legend>{{ t("Table") }}</legend>
            <label
              >{{ t("Table rows")
              }}<input v-model="rows" type="number" min="1" max="20"
            /></label>
            <label
              >{{ t("Table columns")
              }}<input v-model="columns" type="number" min="1" max="20"
            /></label>
            <button @mousedown.prevent @click="tableAction(true)">
              {{ t("Insert table") }}
            </button>
            <label
              >{{ t("Table operation")
              }}<select
                v-model="tableOperation"
                :aria-label="t('Table operation')"
              >
                <option
                  v-for="item in tableOperations"
                  :key="item[0]"
                  :value="item[0]"
                >
                  {{ t(item[1] ?? "") }}
                </option>
              </select></label
            >
            <button @mousedown.prevent @click="tableAction()">
              {{ t("Apply table operation") }}
            </button>
          </fieldset>
          <fieldset class="editor-tools" :disabled="blocked">
            <legend>{{ text.mentions }}</legend>
            <label
              >{{ text.findMentionPerson }}<input v-model="mentionQuery"
            /></label>
            <button
              :disabled="
                writing.state.value.findingMention ||
                writing.state.value.publishing
              "
              @click="writing.searchMention(mentionQuery)"
            >
              {{ text.findMention }}
            </button>
            <button
              v-for="person in writing.state.value.mentionPeople"
              :key="person.id"
              @click="writing.insertMention(person.id)"
            >
              {{
                text.mentionPerson
                  .replace("{value}", person.name)
                  .replace("{id}", person.id)
              }}
            </button>
          </fieldset>
        </details>
        <slot name="tools" />
      </template>
      <p v-if="reply" id="reply-shortcut" class="composer-help">
        {{ shortcutHint }}
      </p>
    </div>
    <p
      v-if="!plain && state.issues.some((issue) => issue.kind === 'protected')"
      role="status"
    >
      {{
        t(
          "Some markup is protected in visual mode. Edit its complete source to change it.",
        )
      }}
    </p>
    <p v-if="inputMessage" role="status">{{ t(inputMessage) }}</p>
    <p v-if="state.message" role="alert">{{ t(state.message) }}</p>
    <p
      v-if="
        !plain &&
        state.issues.some((issue) => issue.kind === 'conversion-error')
      "
      role="alert"
    >
      {{
        t(
          "Visual conversion could not preserve this content. The complete source remains editable.",
        )
      }}
    </p>
    <p
      v-if="!plain && writing.state.value.context?.editorUnresolved"
      role="alert"
    >
      {{
        t(
          "Some visual input has no unambiguous BBCode representation. Complete source is retained. Review it before choosing how it should be interpreted.",
        )
      }}
      <button @click="interpret">
        {{ t("Interpret complete source as BBCode") }}
      </button>
    </p>
    <p
      v-if="sourceIssue"
      id="writing-source-error"
      ref="sourceError"
      role="alert"
    >
      {{
        plain && sourceIssue.code === "required"
          ? privateWritingText(
              "Enter private message text before review.",
              workspace.preferences.state.value.language,
            )
          : reply && sourceIssue.code === "required"
            ? t("Enter reply text before sending.")
            : validationText(
                sourceIssue,
                workspace.preferences.state.value.language,
              )
      }}
    </p>
    <div
      ref="replyField"
      :class="reply ? 'reply-input-row reply-field' : undefined"
    >
      <slot name="leading" />
      <div :class="reply ? 'reply-input-shell' : undefined">
        <div
          v-show="state.mode === 'visual'"
          ref="mount"
          class="visual-editor"
        />
        <label
          v-show="state.mode === 'source'"
          :class="{ 'reply-source-label': reply }"
          >{{
            plain
              ? privateWritingText(
                  "Private message text",
                  workspace.preferences.state.value.language,
                )
              : text.completeSource
          }}<textarea
            ref="source"
            :readonly="blocked"
            :aria-invalid="sourceIssue ? 'true' : undefined"
            :aria-describedby="inputDescription || undefined"
            :value="state.display"
            :placeholder="reply ? replyPlaceholder : undefined"
            :rows="reply ? 1 : expanded ? 14 : 6"
            spellcheck="false"
            @input="input"
            @select="selected"
            @keyup="selected"
            @click="selected"
            @blur="selected"
            @compositionstart.stop="composition(true)"
            @compositionend.stop="composition(false)"
            @keydown.enter="replyShortcut"
            @keydown.meta.z.prevent="travel($event.shiftKey ? 'redo' : 'undo')"
            @keydown.ctrl.z.prevent="travel($event.shiftKey ? 'redo' : 'undo')"
          />
        </label>
        <slot name="expansion" />
      </div>
      <slot name="trailing" />
    </div>
  </div>
</template>
