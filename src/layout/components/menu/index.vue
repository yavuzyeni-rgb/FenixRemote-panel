<template>
  <el-menu
          class="menus"
          :collapse="isCollapse"
          :default-active="activeIndex"
          router
  >
    <menu-item v-for="(route,index) in routes" :key="route.name" :route="route"></menu-item>
  </el-menu>
</template>

<script>
  import { defineComponent, ref, onMounted, watch, computed } from 'vue'
  import { useRouteStore } from '@/store/router'
  import MenuItem from '@/layout/components/menu/item.vue'
  import { useRoute } from 'vue-router'
  import { useAppStore } from '@/store/app'

  export default defineComponent({
    name: 'Menu',
    created () {
    },
    components: { MenuItem },
    setup () {
      const routes = ref([])
      const route = useRoute()
      const app = useAppStore()
      const isCollapse = computed(() => app.setting.sideIsCollapse)
      const activeIndex = computed(() => route.name)

      routes.value = useRouteStore().routes
      return {
        routes,
        activeIndex,
        isCollapse,
      }
    },

  })
</script>

<style lang="scss" scoped>
  .menus {
    --el-menu-bg-color: var(--fx-panel);
    --el-menu-text-color: var(--fx-muted);
    --el-menu-hover-text-color: var(--fx-text);
    --el-menu-active-color: var(--fx-text);
    --el-menu-hover-bg-color: var(--fx-row-hover);
    --el-menu-base-level-padding: 14px;
    border-right: none;
    padding: 4px 10px 16px;
    :deep(.el-menu-item), :deep(.el-sub-menu__title) {
      border-radius: var(--fx-radius);
      margin: 1px 0;
      transition: background-color var(--fx-ease), color var(--fx-ease);
    }
    :deep(.el-menu-item.is-active) {
      background: var(--fx-row-hover);
      font-weight: 600;
      position: relative;
      &::before {
        content: "";
        position: absolute;
        left: 0; top: 8px; bottom: 8px;
        width: 3px;
        border-radius: 2px;
        background: var(--fx-accent);
      }
    }
    :deep(.el-menu) { background: transparent; }
    &.el-menu--collapse { padding: 4px 8px; }
    &:not(.el-menu--collapse) {
      width: var(--sideBarWidth);
    }

  }
</style>
<style>
</style>
