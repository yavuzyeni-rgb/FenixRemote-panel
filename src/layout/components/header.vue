<template>
  <button class="ex-icon" type="button" @click="expandOrFoldSlider" :aria-label="setting.sideIsCollapse ? 'Expand menu' : 'Collapse menu'">
    <el-icon>
      <el-icon-expand v-if="setting.sideIsCollapse"></el-icon-expand>
      <el-icon-fold v-else></el-icon-fold>
    </el-icon>
  </button>
  <Setting></Setting>
</template>

<script>
  import { defineComponent, computed } from 'vue'
  import HeaderMenu from '@/layout/components/menu/index.vue'
  import Setting from '@/layout/components/setting/index.vue'
  import { useAppStore } from '@/store/app'
  import GTags from '@/layout/components/tags/index.vue'

  export default defineComponent({
    name: 'LayerHeader',
    created () {
    },
    components: { HeaderMenu, Setting, GTags },
    watch: {},
    setup (props) {
      const appStore = useAppStore()
      const setting = computed(() => appStore.setting)
      const expandOrFoldSlider = () => {
        appStore.sideCollapse()
      }
      return {
        setting,
        expandOrFoldSlider,
      }
    },

  })
</script>

<style scoped lang="scss">
  .ex-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    margin-left: -6px;
    border: none;
    border-radius: var(--fx-radius);
    background: transparent;
    color: var(--fx-muted);
    font-size: 18px;
    cursor: pointer;
    transition: background-color var(--fx-ease), color var(--fx-ease);
    &:hover { background: var(--fx-row-hover); color: var(--fx-text); }
  }
</style>
<style lang="scss">

</style>
