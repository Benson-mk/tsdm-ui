<script setup lang="ts">
import { ref, useId } from "vue";
import {
  PopoverRoot,
  PopoverTrigger,
  PopoverPortal,
  PopoverContent,
  PopoverClose,
} from "reka-ui";
import WorkspaceIcon from "./WorkspaceIcon.vue";

defineProps<{
  portal: HTMLElement;
  label: string;
  closeLabel: string;
  explanation: string;
}>();
const boundary = ref<HTMLElement | null>(null);
const titleId = useId();
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger
      class="reader-activity-trigger"
      :aria-label="label"
      :title="label"
    >
      <WorkspaceIcon name="about" />
    </PopoverTrigger>
    <PopoverPortal :to="portal">
      <div ref="boundary" class="safe-viewport-boundary" aria-hidden="true" />
      <PopoverContent
        class="reader-activity-details"
        :aria-labelledby="titleId"
        :collision-boundary="boundary"
        :collision-padding="12"
        :side-offset="4"
        align="end"
        @escape-key-down.stop
      >
        <h2 :id="titleId">{{ label }}</h2>
        <p>{{ explanation }}</p>
        <PopoverClose>{{ closeLabel }}</PopoverClose>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
