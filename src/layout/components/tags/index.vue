<template>
  <el-tag v-for="(t, i) in tags"
          :key="t.name"
          class="tag"
          :closable="t.closeable"
          @close="close(t)"
          @click="toTag(t)"
          :class="{ active: t.active }"
          type="info"
          effect="plain">
    {{ T(t.title) }}
  </el-tag>
</template>

<script>
  import { defineComponent, ref, onMounted, watch } from 'vue'
  import { useTagsStore } from '@/store/tags'
  import { useRoute, useRouter } from 'vue-router'
  import { T } from '@/utils/i18n'

  export default defineComponent({
    name: 'Index',
    setup () {
      const tags = ref([])
      const tagsStore = useTagsStore()
      const route = useRoute()
      const router = useRouter()
      tags.value = tagsStore.tags

      const addTag = (route) => {
        if (!route.meta?.hide && route.name) {
          tagsStore.addTag(route)
        }
      }
      const close = (tag) => {
        tagsStore.removeTag(tag)
        if (tag.active) {
          toLastTag()
        }
      }
      const toLastTag = () => {
        if (tags.value.length) {
          router.push({ name: tags.value[tags.value.length - 1].name })
        }
      }
      const init = () => {
        if (!tagsStore.tags.length) {
          tagsStore.initTags()
        }
        addTag(route)
      }

      const toTag = (tag) => {
        if (tag.name !== route.name) {
          router.push({ name: tag.name })
        }
      }

      onMounted(init)
      watch(route, (val) => {
        addTag(val)
      })
      return {
        tags,
        addTag,
        close,
        toLastTag,
        toTag,
        T,
      }
    },
  })
</script>

<style lang="scss" scoped>
.tag {
  --el-tag-bg-color: transparent;
  --el-tag-border-color: var(--fx-border);
  --el-tag-text-color: var(--fx-muted);
  --el-tag-hover-color: var(--fx-text);
  border-radius: var(--fx-radius);
  height: 26px;
  padding: 0 10px;
  cursor: pointer;
  transition: background-color var(--fx-ease), color var(--fx-ease), border-color var(--fx-ease);

  &:hover { --el-tag-bg-color: var(--fx-row-hover); --el-tag-text-color: var(--fx-text); }
  &.active {
    --el-tag-bg-color: var(--fx-row-hover);
    --el-tag-border-color: var(--fx-accent);
    --el-tag-text-color: var(--fx-text);
    font-weight: 600;
  }
}
</style>
