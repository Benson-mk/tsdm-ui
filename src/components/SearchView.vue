<script setup lang="ts">
import { computed, type DeepReadonly } from "vue";
import type { Search, SearchField } from "../forum-client";
import type { Preferences } from "../workspace/preferences";
import { strings, description, insert } from "../layouts/strings";
const props = defineProps<{
  search: DeepReadonly<Search>;
  loading: boolean;
  language: Preferences["language"];
  warningId: string;
  secondary?: boolean;
  selection?: string | null;
}>();
const text = computed(() => strings(props.language));
const genericNativeWarning =
  "Search may use forum credits and is subject to frequency limits.";
const isGenericWarning = (restriction: string) =>
  restriction === genericNativeWarning ||
  restriction === text.value.searchEffects;
const warning = computed(
  () =>
    props.search.form.restrictions.find(isGenericWarning) ??
    text.value.searchEffects,
);
const distinctRestrictions = computed(() =>
  props.search.form.restrictions.filter(
    (restriction) => !isGenericWarning(restriction),
  ),
);
const fieldLabel = (field: DeepReadonly<SearchField>) =>
  field.labelFromForum === false
    ? description(field.label, props.language)
    : field.label;
const fieldGroups = computed(() => {
  const fields = props.search.form.fields;
  const isPrimary = (field: DeepReadonly<SearchField>) =>
    field.name === "srchtxt" || field.name === "srchuname";
  const primary = fields.filter(isPrimary);
  const hasUsablePrimary = primary.some(
    (field) =>
      field.kind === "text" &&
      !field.disabled &&
      !field.readOnly &&
      field.maxLength !== 0,
  );
  if (!hasUsablePrimary) return [{ advanced: false, fields }];
  const secondary = fields.filter((field) => !isPrimary(field));
  return [
    { advanced: false, fields: primary },
    ...(secondary.length ? [{ advanced: true, fields: secondary }] : []),
  ];
});
const changedAdvanced = computed(
  () =>
    fieldGroups.value
      .find((group) => group.advanced)
      ?.fields.filter((field) => {
        const edited = props.search.edited[field.name] ?? field.values;
        return (
          !field.disabled &&
          (edited.length !== field.values.length ||
            field.values.some((value) => !edited.includes(value)))
        );
      }).length ?? 0,
);
const emit = defineEmits<{
  edit: [name: string, values: string[]];
  submit: [];
}>();
function edit(name: string, event: Event) {
  const target = event.target;
  if (target instanceof HTMLInputElement) emit("edit", name, [target.value]);
  if (target instanceof HTMLSelectElement)
    emit(
      "edit",
      name,
      [...target.selectedOptions].map((option) => option.value),
    );
}
function choice(name: string, value: string, multiple: boolean, event: Event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  emit(
    "edit",
    name,
    multiple
      ? target.checked
        ? [...(props.search.edited[name] ?? []), value]
        : (props.search.edited[name] ?? []).filter((v) => v !== value)
      : [value],
  );
}
const changed = computed(
  () =>
    props.search.effective !== null &&
    JSON.stringify(props.search.edited) !==
      JSON.stringify(props.search.submitted),
);
const effective = computed(() =>
  Object.entries(props.search.effective ?? {}).map(([name, values]) => {
    const field = props.search.form.fields.find(
      (f) => f.name === name && !f.disabled,
    );
    return `${field ? fieldLabel(field) : name}: ${values.map((v) => field?.options.find((o) => o.value === v)?.label ?? v).join(", ") || text.value.forumDefault}`;
  }),
);
</script>
<template>
  <section
    class="overview pane results-pane search-pane"
    :class="{ 'secondary-results': secondary }"
    data-scroll-pane="results"
    :aria-label="text.searchOverviewLabel"
  >
    <h1>{{ text.search }}</h1>
    <p>{{ text.searchExplanation }}</p>
    <p v-for="restriction in distinctRestrictions" :key="restriction">
      {{ restriction }}
    </p>
    <form v-if="!secondary" @submit.prevent="emit('submit')">
      <component
        :is="group.advanced ? 'details' : 'div'"
        v-for="group in fieldGroups"
        :key="String(group.advanced)"
        :class="group.advanced ? 'search-advanced' : 'search-primary'"
      >
        <summary v-if="group.advanced">
          {{ text.searchMoreCriteria
          }}<span v-if="changedAdvanced">
            ·
            {{ insert(text.searchEditedCount, String(changedAdvanced)) }}</span
          >
        </summary>
        <template
          v-for="(field, index) in group.fields"
          :key="`${field.name}-${index}`"
        >
          <fieldset
            v-if="field.kind === 'choices'"
            :disabled="field.disabled || loading"
          >
            <legend>{{ fieldLabel(field) }}</legend>
            <label v-for="option in field.options" :key="option.value"
              ><input
                :type="field.multiple ? 'checkbox' : 'radio'"
                :name="field.name"
                :value="option.value"
                :checked="
                  search.edited[field.name]?.includes(option.value) ?? false
                "
                :disabled="option.disabled"
                @change="
                  choice(field.name, option.value, field.multiple, $event)
                "
              />{{ option.label }}</label
            >
          </fieldset>
          <label v-else class="search-field"
            >{{ fieldLabel(field) }}
            <input
              v-if="field.kind === 'text'"
              :value="search.edited[field.name]?.[0] ?? ''"
              :maxlength="field.maxLength ?? undefined"
              :readonly="field.readOnly"
              :disabled="field.disabled || loading"
              @input="edit(field.name, $event)"
            />
            <select
              v-else
              :aria-label="fieldLabel(field)"
              :multiple="field.multiple"
              :value="
                field.multiple
                  ? search.edited[field.name]
                  : search.edited[field.name]?.[0]
              "
              :disabled="field.disabled || loading"
              @change="edit(field.name, $event)"
            >
              <option
                v-for="option in field.options"
                :key="option.value"
                :value="option.value"
                :disabled="option.disabled"
              >
                {{ option.label }}
              </option>
            </select>
          </label>
        </template>
      </component>
      <p :id="warningId">{{ warning }}</p>
      <button
        class="primary-action"
        type="submit"
        :disabled="loading"
        :aria-describedby="warningId"
      >
        {{ text.search }}
      </button>
    </form>
    <p v-if="changed" role="status">{{ text.editedSearch }}</p>
    <section
      v-if="search.results"
      class="search-results"
      :aria-label="text.searchResults"
    >
      <h2>{{ text.searchResults }}</h2>
      <p>{{ search.results.summary }}</p>
      <p v-if="!search.results.rows.length">{{ text.noSearchMatches }}</p>
      <ul :aria-label="text.effectiveSearch">
        <li v-for="item in effective" :key="item">{{ item }}</li>
      </ul>
      <p>{{ text.page }} {{ search.results.pages.current }}</p>
      <div
        v-for="row in search.results.rows"
        :id="`row-${row.id}`"
        :key="row.id"
        class="thread-row"
        :data-thread-id="row.id"
      >
        <a
          class="subject"
          :href="row.url"
          :aria-current="selection === row.id ? 'true' : undefined"
          >{{ row.label }}</a
        ><span>{{ row.author.label }}</span
        ><span>{{ row.board.label }}</span
        ><time>{{ row.date }}</time
        ><span>{{ row.stats }}</span>
        <p>{{ row.snippet }}</p>
      </div>
      <nav :aria-label="text.searchPages">
        <a
          v-for="link in search.results.pages.links"
          :key="link.url"
          :href="link.url"
          >{{ link.label }}</a
        >
      </nav>
    </section>
  </section>
</template>
