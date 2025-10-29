// .vitepress/theme/index.js
import DefaultTheme from 'vitepress/theme'
import './styles/custom.css'
import VueKonva from 'vue-konva'

export default {
  extends: DefaultTheme,
  enhanceApp({ app, router, siteData }) {
    // Register vue-konva globally for canvas components
    app.use(VueKonva)
  }
}
