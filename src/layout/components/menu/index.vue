<template>
  <nav class="fx-nav" :class="{ collapsed }" aria-label="Ana menü">
    <section v-for="s in sections" :key="s.title" class="fx-nav-section">
      <h2 v-if="!collapsed" class="fx-nav-title">{{ s.title }}</h2>
      <div v-else class="fx-nav-sep" aria-hidden="true"></div>
      <router-link
          v-for="item in s.items"
          :key="item.name"
          :to="{ name: item.name }"
          class="fx-nav-link"
          :class="{ active: isActive(item) }"
          :title="collapsed ? item.label : item.desc"
          :aria-current="isActive(item) ? 'page' : undefined"
      >
        <el-icon class="fx-nav-icon"><component :is="`el-icon-${item.icon}`"></component></el-icon>
        <span v-if="!collapsed" class="fx-nav-label">{{ item.label }}</span>
      </router-link>
    </section>
  </nav>
</template>

<script setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { useRouteStore } from '@/store/router'
  import { useAppStore } from '@/store/app'
  import { navSections } from '@/layout/fenix-nav'

  const route = useRoute()
  const routeStore = useRouteStore()
  const appStore = useAppStore()
  const collapsed = computed(() => appStore.setting.sideIsCollapse)

  const allowed = computed(() => {
    const names = new Set()
    const walk = rs => rs.forEach(r => { if (r.name) names.add(r.name); if (r.children) walk(r.children) })
    walk(routeStore.routes)
    return names
  })

  const sections = computed(() => navSections
    .map(s => ({ ...s, items: s.items.filter(i => allowed.value.has(i.name)) }))
    .filter(s => s.items.length))

  const isActive = item => route.name === item.name || item.also?.includes(route.name)
</script>

<style lang="scss" scoped>
.fx-nav {
  padding: 4px 12px 20px;
  &.collapsed { padding: 4px 8px 20px; }
}
.fx-nav-section + .fx-nav-section { margin-top: 14px; }
.fx-nav-title {
  margin: 0;
  padding: 6px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--fx-muted);
}
.fx-nav-sep { height: 1px; margin: 6px 6px 8px; background: var(--fx-border); }
.fx-nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 0 10px;
  border-radius: var(--fx-radius);
  color: var(--fx-muted);
  text-decoration: none;
  font-size: 14px;
  transition: background-color var(--fx-ease), color var(--fx-ease);
  &:hover { background: var(--fx-row-hover); color: var(--fx-text); }
  &.active {
    background: var(--fx-row-hover);
    color: var(--fx-text);
    font-weight: 600;
    &::before {
      content: "";
      position: absolute;
      left: 0; top: 8px; bottom: 8px;
      width: 3px;
      border-radius: 2px;
      background: var(--fx-accent);
    }
    .fx-nav-icon { color: var(--fx-accent); }
  }
  .collapsed & { justify-content: center; padding: 0; }
}
.fx-nav-icon { font-size: 16px; flex: none; }
.fx-nav-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
