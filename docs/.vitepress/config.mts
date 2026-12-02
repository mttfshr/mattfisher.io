import { defineConfig } from 'vitepress'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import Database from 'better-sqlite3'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Helper function to extract description from item
function getDescription(item) {
  if (item.description) return item.description

  // Extract from content for markdown types
  if (item.data.content) {
    const plainText = item.data.content
      .replace(/^#+\s+/gm, '') // Remove headers
      .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.+?)\*/g, '$1') // Remove italic
      .replace(/\[(.+?)\]\(.+?\)/g, '$1') // Remove links
      .replace(/`(.+?)`/g, '$1') // Remove inline code
      .trim()

    return plainText.length > 200
      ? plainText.substring(0, 200) + '...'
      : plainText
  }

  return ''
}

// Helper function to get thumbnail URL with fallback
function getThumbnailUrl(item) {
  // Type-specific thumbnail logic
  if (item.data.thumbnail_url) return item.data.thumbnail_url
  if (item.data.image_url) return item.data.image_url
  if (item.data.cover_image) return item.data.cover_image

  // Fallback to site default (you can customize this)
  return 'https://mattfisher.io/og-image.png' // Default OG image
}

export default defineConfig({
  title: 'Matt Fisher',

  // Videos section hidden for now: not built in production, still previewable in dev
  srcExclude: process.env.NODE_ENV === 'production' ? ['videos/**'] : [],

  description: 'Personal website and creative portfolio',

  // Web fonts for contemporary art aesthetic
  head: [
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', {
      href: 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&family=Inter:wght@400;500;600&family=Fira+Code:wght@400;500&display=swap',
      rel: 'stylesheet'
    }]
  ],

  // Ignore dead links during build (these pages don't exist yet)
  ignoreDeadLinks: [
    '/workbook/',
    '/videos/',
    '/log/',
    '/notes/',
    '/pins/',
    /^\/f\//
  ],

  // Transform head for SEO meta tags
  // Note: Item detail pages handle their own SEO metadata via data loader approach
  transformHead({ pageData }) {
    return []
  },

  themeConfig: {
    nav: [
      { text: 'f_', link: '/f/' }
    ],

    // Public profile link shown in the top bar (set when known)
    bluesky: '',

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
    },
    
    // Configure dev server with API routes
    server: {
      port: 5173
    },
    
    // Add middleware for API routes
    plugins: [
      {
        // The DB lives outside docs/ (Vite's watch root), so loaders that
        // `watch` it never hot-reload unless the file is added explicitly.
        name: 'watch-db',
        configureServer(server) {
          server.watcher.add(resolve(__dirname, '../../data/mattfisher.db'))
        }
      },
      {
        name: 'dev-api',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            console.log('Request:', req.method, req.url);
            
            if (req.url?.startsWith('/api/')) {
              console.log('Handling API request:', req.url);
              try {
                // Dynamically import to avoid loading in browser
                const { handleAPIRequest } = await import('./dev-api/handler.js');
                await handleAPIRequest(req, res);
              } catch (error) {
                console.error('API Error:', error);
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: error.message }));
              }
            } else {
              next();
            }
          });
        }
      }
    ]
  },

  // Build-time hooks
  async buildEnd(siteConfig) {
    console.log('\n📦 Build Complete - Collection Summary:');

    const db = new Database('./data/mattfisher.db', { readonly: true });

    try {
      // Get public collections with validation
      const publicCollections = db.prepare(`
        SELECT * FROM collections WHERE public = 1
      `).all();

      // Validate tag queries and count items
      const warnings = [];
      const collectionStats = [];

      for (const collection of publicCollections) {
        let tagQuery;
        let itemCount = 0;
        let status = 'OK';

        // Validate tag query JSON
        try {
          tagQuery = JSON.parse(collection.tag_query);
        } catch (err) {
          warnings.push(`Invalid tag query JSON in "${collection.name}" (${collection.slug})`);
          status = 'ERROR';
          collectionStats.push({ collection, itemCount, status });
          continue;
        }

        // Count matching items (basic validation)
        // In production, the actual filtering happens client-side via the page
        try {
          // Just verify the structure is valid, don't evaluate fully at build time
          if (!tagQuery || typeof tagQuery !== 'object') {
            warnings.push(`Invalid tag query structure in "${collection.name}" (${collection.slug})`);
            status = 'WARN';
          }
        } catch (err) {
          warnings.push(`Error processing "${collection.name}": ${err.message}`);
          status = 'ERROR';
        }

        collectionStats.push({ collection, itemCount, status });
      }

      // Report generation
      console.log(`\n✅ Generated ${publicCollections.length} public collection pages:\n`);
      collectionStats.forEach(({ collection, itemCount, status }) => {
        const icon = status === 'OK' ? '✓' : status === 'WARN' ? '⚠' : '✗';
        console.log(`   ${icon} /collections/${collection.slug}`);
        console.log(`      "${collection.name}"`);
        if (status !== 'OK') {
          console.log(`      Status: ${status}`);
        }
      });

      // Get private collections count
      const privateCount = db.prepare(`
        SELECT COUNT(*) as count FROM collections WHERE public = 0
      `).get();

      console.log(`\n🔒 ${privateCount.count} private collections (not included in build)`);

      // Show warnings
      if (warnings.length > 0) {
        console.log(`\n⚠️  Build Warnings (${warnings.length}):\n`);
        warnings.forEach(warning => {
          console.log(`   - ${warning}`);
        });
      }

      // Success summary
      const errors = collectionStats.filter(s => s.status === 'ERROR').length;
      const warns = collectionStats.filter(s => s.status === 'WARN').length;

      if (errors > 0) {
        console.log(`\n❌ Build completed with ${errors} errors, ${warns} warnings`);
      } else if (warns > 0) {
        console.log(`\n⚠️  Build completed with ${warns} warnings`);
      } else {
        console.log(`\n✅ Build completed successfully - all collections valid`);
      }

    } catch (error) {
      console.error('\n❌ Error during build summary:', error);
    } finally {
      db.close();
    }
  }
})
