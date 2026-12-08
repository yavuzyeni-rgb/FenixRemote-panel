<template>
  <div class="fx-brand" :class="{ compact }">
    <span class="fx-mark" v-html="phoenix"></span>
    <span v-if="!compact" class="fx-wordmark">Fenix<span>Remote</span></span>
  </div>
</template>

<script setup>
  import phoenix from '@/assets/phoenix.svg?raw'

  defineProps({ compact: { type: Boolean, default: false } })
</script>

<style scoped lang="scss">
.fx-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.fx-mark :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
