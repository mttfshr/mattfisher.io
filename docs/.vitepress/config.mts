import { defineConfig } from 'vitepress'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  title: 'Matt Fisher',
  description: 'Personal website and creative portfolio',
  
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' }
    ],
    
    socialLinks: [
      // Add as needed during spec implementation
    ]
  },

  vite: {
    resolve: {
      alias: {
        '@components': resolve(__dirname, './components'),
        '@primitives': resolve(__dirname, './theme/components'),
        '@services': resolve(__dirname, './services'),
        '@utils': resolve(__dirname, './utils'),
        '@composables': resolve(__dirname, './composables')
      }
    }
  }
})
