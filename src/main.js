import { createApp } from 'vue'
import App from './App.vue'
import './css/app.css'
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/300.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import 'tippy.js/dist/tippy.css'
import 'tippy.js/themes/light-border.css'
import 'tippy.js/animations/shift-away-subtle.css'
import { tooltipDirective } from './utils/tooltip.js'

const app = createApp(App)

app.directive('tooltip', tooltipDirective)

app.mount('#app')
