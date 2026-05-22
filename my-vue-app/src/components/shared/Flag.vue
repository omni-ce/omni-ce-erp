<script lang="ts">
import * as flags from "@/assets/flags";

const props = defineProps<{
  code: string;
}>();
</script>
<template>
  <img :src="flags[props.code]" alt="" />
</template>
