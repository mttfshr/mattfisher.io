// .vitepress/theme/index.js
import DefaultTheme from 'vitepress/theme'
import './styles/base.css'
import './styles/zones/vibrant.css'
import './styles/zones/immersive.css'
import './styles/components/prose.css'
import './styles/components/card.css'
import './styles/components/button.css'
import './styles/components/density.css'
import './styles/components/f-notebook.css'
import './styles/custom.css'
import VueKonva from 'vue-konva'

// Import custom layouts
import Layout from './Layout.vue'
import FCell from '../components/f/FCell.vue'
import VibrantZone from './layouts/VibrantZone.vue'
import ImmersiveZone from './layouts/ImmersiveZone.vue'

export default {
  extends: DefaultTheme,
  Layout, // Use custom Layout with global FABStack
  enhanceApp({ app, router, siteData }) {
    // Register vue-konva globally for canvas components
    app.use(VueKonva)

    // Register custom layouts
    app.component('FCell', FCell)
    app.component('VibrantZone', VibrantZone)
    app.component('ImmersiveZone', ImmersiveZone)
  }
}
