<template>
  <el-config-provider :locale="appStore.setting.locale.value">
    <el-container :style="{'--sideBarWidth': sideBarWidth}">
      <el-aside :width="leftWidth" class="app-left">
        <g-aside></g-aside>
      </el-aside>
      <el-container class="app-container">
        <el-header class="app-header">
          <g-header></g-header>
        </el-header>

        <el-main class="app-main">
          <header class="page-head">
            <h1>{{ pageTitle }}</h1>
            <p v-if="pageDesc" class="page-desc">{{ pageDesc }}</p>
          </header>
          <router-view v-slot="{ Component }">
            <transition mode="out-in" name="el-fade-in-linear">
              <component :is="Component"/>
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </el-container>
  </el-config-provider>
</template>

<script setup>
  import { useAppStore } from '@/store/app'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { T } from '@/utils/i18n'
  import { findNavItem } from '@/layout/fenix-nav'
  import GAside from '@/layout/components/aside.vue'
  import GHeader from '@/layout/components/header.vue'

  const appStore = useAppStore()
  const route = useRoute()
  const sideBarWidth = computed(() => appStore.setting.locale.sideBarWidth)
  const leftWidth = computed(() => appStore.setting.sideIsCollapse ? '64px' : 'var(--sideBarWidth)')

  const navItem = computed(() => findNavItem(route.name))
  const pageTitle = computed(() => {
    const own = T(route.meta?.title)
    if (navItem.value && navItem.value.name === route.name) return navItem.value.label
    return own || navItem.value?.label || ''
  })
  const pageDesc = computed(() => (navItem.value && navItem.value.name === route.name) ? navItem.value.desc : '')
</script>

<style lang="scss" scoped>
.app-header {
  background: var(--fx-panel);
  color: var(--fx-text);
  border-bottom: 1px solid var(--fx-border);
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 20px;
}

.app-left {
  transition: width 0.2s ease;
  overflow: hidden;
}

.app-container {
  min-height: 100vh;
  background: var(--fx-bg);
}

.app-main {
  padding: 24px;
}

.page-head {
  margin-bottom: 16px;
  h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    color: var(--fx-text);
  }
  .page-desc {
    margin: 4px 0 0;
    max-width: 760px;
    color: var(--fx-muted);
    font-size: 13.5px;
  }
}
</style>
