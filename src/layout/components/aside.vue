<template>
  <div class="sidebar">
    <router-link to="/" class="sidebar-brand" :class="{ compact: collapsed }" aria-label="FenixRemote">
      <fx-brand :compact="collapsed"></fx-brand>
    </router-link>
    <el-scrollbar class="scroll-sidebar">
      <menus></menus>
    </el-scrollbar>
  </div>
</template>
<script setup>
  import { computed } from 'vue'
  import Menus from '@/layout/components/menu/index.vue'
  import FxBrand from '@/components/FxBrand.vue'
  import { useAppStore } from '@/store/app'

  const appStore = useAppStore()
  const collapsed = computed(() => appStore.setting.sideIsCollapse)
</script>

<style scoped lang="scss">
.sidebar {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--fx-panel);
  border-right: 1px solid var(--fx-border);
}
.sidebar-brand {
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 18px;
  text-decoration: none;
  flex: none;
  &.compact { padding: 0; justify-content: center; }
}
.scroll-sidebar {
  flex: 1;
  min-height: 0;
}
</style>
