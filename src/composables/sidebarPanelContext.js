import { inject } from 'vue'

export const sidebarPanelContextKey = Symbol('sidebar-panel-context')

export const useSidebarPanelContext = () => {
  const context = inject(sidebarPanelContextKey, null)

  if (!context) {
    throw new Error('Sidebar panel context is not available.')
  }

  return context
}
