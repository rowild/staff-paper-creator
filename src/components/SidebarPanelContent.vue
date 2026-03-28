<template>
  <SidebarConfigPanel v-if="sidebarMode === 'config'" />
  <SidebarMarginaliaPanel v-else-if="sidebarMode === 'marginalia'" />
  <SidebarPresetsPanel v-else-if="sidebarMode === 'presets'" />
</template>

<script>
import { defineComponent } from 'vue'
import SidebarConfigPanel from './SidebarConfigPanel.vue'
import SidebarMarginaliaPanel from './SidebarMarginaliaPanel.vue'
import SidebarPresetsPanel from './SidebarPresetsPanel.vue'
import { useSidebarPanelContext } from '../composables/sidebarPanelContext.js'

export default defineComponent({
  name: 'SidebarPanelContent',
  components: {
    SidebarConfigPanel,
    SidebarMarginaliaPanel,
    SidebarPresetsPanel,
  },
  setup() {
    return useSidebarPanelContext()
  },
})
</script>
