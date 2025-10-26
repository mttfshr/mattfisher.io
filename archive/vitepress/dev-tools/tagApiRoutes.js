// Tag Management API Routes
// Endpoints for bulk tag operations with undo/redo support

import path from 'path'
import {
  findPinsByUrls,
  findPinsInFile,
  addTagsToPin,
  removeTagsFromPin,
  renameTagInPin,
  updatePinsInFile,
  validateTags
} from './modules/tagOperations.js'
import historyManager from './modules/historyManager.js'
import fs from 'fs/promises'

const PINS_DIR = path.resolve(process.cwd(), 'docs/pins')

/**
 * Setup tag management API routes
 * @param {Object} server - Vite dev server instance
 */
export function setupTagAPI(server) {
  console.log('🏷️  Setting up tag management API...')

  // Middleware to parse JSON bodies for tag endpoints
  server.middlewares.use('/api/admin/tags', (req, res, next) => {
    if (req.method === 'POST') {
      let body = ''
      req.on('data', chunk => {
        body += chunk.toString()
      })
      req.on('end', () => {
        try {
          req.body = JSON.parse(body)
        } catch (error) {
          req.body = {}
        }
        next()
      })
    } else {
      next()
    }
  })

  // Add tags to pins
  server.middlewares.use('/api/admin/tags/add', async (req, res, next) => {
    if (req.method === 'POST') {
      try {
        const { urls, tags } = req.body

        // Validate request
        if (!Array.isArray(urls) || urls.length === 0) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'urls must be a non-empty array' }))
          return
        }

        // Validate tags
        const validation = validateTags(tags)
        if (!validation.valid) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Invalid tags', details: validation.errors }))
          return
        }

        // Find pins
        const pins = await findPinsByUrls(urls, PINS_DIR)
        if (pins.length === 0) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: 'No pins found with provided URLs' }))
          return
        }

        // Store original state for undo (complete pin data)
        const originalState = pins.map(pin => ({
          url: pin.url,
          title: pin.title,
          tags: [...pin.tags],
          collections: pin.collections ? [...pin.collections] : [],
          listMarker: pin.listMarker || '- ',
          filePath: pin.filePath,
          lineNumber: pin.lineNumber,
          originalLine: pin.originalLine
        }))

        // Add tags to each pin
        const modifiedPins = pins.map(pin => addTagsToPin(pin, tags))

        // Group by file for updates
        const pinsByFile = {}
        modifiedPins.forEach(pin => {
          if (!pinsByFile[pin.filePath]) {
            pinsByFile[pin.filePath] = []
          }
          pinsByFile[pin.filePath].push(pin)
        })

        // Update files
        const filesModified = []
        for (const [filePath, filePins] of Object.entries(pinsByFile)) {
          await updatePinsInFile(filePath, filePins)
          filesModified.push(path.basename(filePath))
        }

        // Create operation record
        const operation = {
          type: 'addTags',
          data: {
            urls,
            tags
          },
          reverse: {
            type: 'restoreState',
            originalState
          },
          result: {
            filesModified,
            pinsAffected: modifiedPins.length,
            success: true,
            errors: []
          }
        }

        // Add to history
        historyManager.addOperation(operation)

        // Trigger VitePress reload
        server.ws.send({ type: 'full-reload' })

        // Send success response
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          success: true,
          operation: {
            id: operation.id,
            type: operation.type,
            pinsAffected: modifiedPins.length,
            filesModified
          },
          canUndo: historyManager.canUndo(),
          canRedo: historyManager.canRedo()
        }))
        return
      } catch (error) {
        console.error('Error adding tags:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to add tags', details: error.message }))
        return
      }
    }
    next()
  })

  // Remove tags from pins
  server.middlewares.use('/api/admin/tags/remove', async (req, res, next) => {
    if (req.method === 'POST') {
      try {
        const { urls, tags } = req.body

        // Validate request
        if (!Array.isArray(urls) || urls.length === 0) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'urls must be a non-empty array' }))
          return
        }

        if (!Array.isArray(tags) || tags.length === 0) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'tags must be a non-empty array' }))
          return
        }

        // Find pins
        const pins = await findPinsByUrls(urls, PINS_DIR)
        if (pins.length === 0) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: 'No pins found with provided URLs' }))
          return
        }

        // Store original state for undo (complete pin data)
        const originalState = pins.map(pin => ({
          url: pin.url,
          title: pin.title,
          tags: [...pin.tags],
          collections: pin.collections ? [...pin.collections] : [],
          listMarker: pin.listMarker || '- ',
          filePath: pin.filePath,
          lineNumber: pin.lineNumber,
          originalLine: pin.originalLine
        }))

        // Remove tags from each pin
        const modifiedPins = pins.map(pin => removeTagsFromPin(pin, tags))

        // Group by file for updates
        const pinsByFile = {}
        modifiedPins.forEach(pin => {
          if (!pinsByFile[pin.filePath]) {
            pinsByFile[pin.filePath] = []
          }
          pinsByFile[pin.filePath].push(pin)
        })

        // Update files
        const filesModified = []
        for (const [filePath, filePins] of Object.entries(pinsByFile)) {
          await updatePinsInFile(filePath, filePins)
          filesModified.push(path.basename(filePath))
        }

        // Create operation record
        const operation = {
          type: 'removeTags',
          data: {
            urls,
            tags
          },
          reverse: {
            type: 'restoreState',
            originalState
          },
          result: {
            filesModified,
            pinsAffected: modifiedPins.length,
            success: true,
            errors: []
          }
        }

        // Add to history
        historyManager.addOperation(operation)

        // Trigger VitePress reload
        server.ws.send({ type: 'full-reload' })

        // Send success response
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          success: true,
          operation: {
            id: operation.id,
            type: operation.type,
            pinsAffected: modifiedPins.length,
            filesModified
          },
          canUndo: historyManager.canUndo(),
          canRedo: historyManager.canRedo()
        }))
        return
      } catch (error) {
        console.error('Error removing tags:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to remove tags', details: error.message }))
        return
      }
    }
    next()
  })

  // Rename tag globally
  server.middlewares.use('/api/admin/tags/rename', async (req, res, next) => {
    if (req.method === 'POST') {
      try {
        const { oldTag, newTag, scope = 'all', urls = [] } = req.body

        // Validate request
        if (!oldTag || !newTag) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'oldTag and newTag are required' }))
          return
        }

        // Validate tags
        const validation = validateTags([oldTag, newTag])
        if (!validation.valid) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Invalid tags', details: validation.errors }))
          return
        }

        let pinsToModify = []

        if (scope === 'all') {
          // Find all pins with the old tag across all files
          const files = await fs.readdir(PINS_DIR)
          const mdFiles = files.filter(f => f.endsWith('.md') && f !== 'index.md')

          for (const file of mdFiles) {
            const filePath = path.join(PINS_DIR, file)
            const pins = await findPinsInFile(filePath)
            const pinsWithTag = pins.filter(pin => pin.tags.includes(oldTag))
            pinsToModify.push(...pinsWithTag)
          }
        } else {
          // Only rename for selected pins
          if (!Array.isArray(urls) || urls.length === 0) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'urls required for selected scope' }))
            return
          }
          pinsToModify = await findPinsByUrls(urls, PINS_DIR)
        }

        if (pinsToModify.length === 0) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: 'No pins found with the specified tag' }))
          return
        }

        // Store original state for undo (complete pin data)
        const originalState = pinsToModify.map(pin => ({
          url: pin.url,
          title: pin.title,
          tags: [...pin.tags],
          collections: pin.collections ? [...pin.collections] : [],
          listMarker: pin.listMarker || '- ',
          filePath: pin.filePath,
          lineNumber: pin.lineNumber,
          originalLine: pin.originalLine
        }))

        // Rename tag in each pin
        const modifiedPins = pinsToModify.map(pin => renameTagInPin(pin, oldTag, newTag))

        // Group by file for updates
        const pinsByFile = {}
        modifiedPins.forEach(pin => {
          if (!pinsByFile[pin.filePath]) {
            pinsByFile[pin.filePath] = []
          }
          pinsByFile[pin.filePath].push(pin)
        })

        // Update files
        const filesModified = []
        for (const [filePath, filePins] of Object.entries(pinsByFile)) {
          await updatePinsInFile(filePath, filePins)
          filesModified.push(path.basename(filePath))
        }

        // Create operation record
        const operation = {
          type: 'renameTags',
          data: {
            oldTag,
            newTag,
            scope,
            urls: scope === 'selected' ? urls : []
          },
          reverse: {
            type: 'restoreState',
            originalState
          },
          result: {
            filesModified,
            pinsAffected: modifiedPins.length,
            success: true,
            errors: []
          }
        }

        // Add to history
        historyManager.addOperation(operation)

        // Trigger VitePress reload
        server.ws.send({ type: 'full-reload' })

        // Send success response
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          success: true,
          operation: {
            id: operation.id,
            type: operation.type,
            pinsAffected: modifiedPins.length,
            filesModified
          },
          canUndo: historyManager.canUndo(),
          canRedo: historyManager.canRedo()
        }))
        return
      } catch (error) {
        console.error('Error renaming tag:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to rename tag', details: error.message }))
        return
      }
    }
    next()
  })

  // Merge tags
  server.middlewares.use('/api/admin/tags/merge', async (req, res, next) => {
    if (req.method === 'POST') {
      try {
        const { sourceTag, targetTag, deleteSource = true } = req.body

        // Validate request
        if (!sourceTag || !targetTag) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'sourceTag and targetTag are required' }))
          return
        }

        // Validate tags
        const validation = validateTags([sourceTag, targetTag])
        if (!validation.valid) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Invalid tags', details: validation.errors }))
          return
        }

        // Find all pins with source tag
        const files = await fs.readdir(PINS_DIR)
        const mdFiles = files.filter(f => f.endsWith('.md') && f !== 'index.md')

        let pinsToModify = []
        for (const file of mdFiles) {
          const filePath = path.join(PINS_DIR, file)
          const pins = await findPinsInFile(filePath)
          const pinsWithTag = pins.filter(pin => pin.tags.includes(sourceTag))
          pinsToModify.push(...pinsWithTag)
        }

        if (pinsToModify.length === 0) {
          res.statusCode = 404
          res.end(JSON.stringify({ error: 'No pins found with source tag' }))
          return
        }

        // Store original state for undo (complete pin data)
        const originalState = pinsToModify.map(pin => ({
          url: pin.url,
          title: pin.title,
          tags: [...pin.tags],
          collections: pin.collections ? [...pin.collections] : [],
          listMarker: pin.listMarker || '- ',
          filePath: pin.filePath,
          lineNumber: pin.lineNumber,
          originalLine: pin.originalLine
        }))

        // Merge: add target tag and optionally remove source tag
        const modifiedPins = pinsToModify.map(pin => {
          let modified = addTagsToPin(pin, [targetTag])
          if (deleteSource) {
            modified = removeTagsFromPin(modified, [sourceTag])
          }
          return modified
        })

        // Group by file for updates
        const pinsByFile = {}
        modifiedPins.forEach(pin => {
          if (!pinsByFile[pin.filePath]) {
            pinsByFile[pin.filePath] = []
          }
          pinsByFile[pin.filePath].push(pin)
        })

        // Update files
        const filesModified = []
        for (const [filePath, filePins] of Object.entries(pinsByFile)) {
          await updatePinsInFile(filePath, filePins)
          filesModified.push(path.basename(filePath))
        }

        // Create operation record
        const operation = {
          type: 'mergeTags',
          data: {
            sourceTag,
            targetTag,
            deleteSource
          },
          reverse: {
            type: 'restoreState',
            originalState
          },
          result: {
            filesModified,
            pinsAffected: modifiedPins.length,
            sourceOccurrences: pinsToModify.length,
            success: true,
            errors: []
          }
        }

        // Add to history
        historyManager.addOperation(operation)

        // Trigger VitePress reload
        server.ws.send({ type: 'full-reload' })

        // Send success response
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          success: true,
          operation: {
            id: operation.id,
            type: operation.type,
            pinsAffected: modifiedPins.length,
            filesModified
          },
          canUndo: historyManager.canUndo(),
          canRedo: historyManager.canRedo()
        }))
        return
      } catch (error) {
        console.error('Error merging tags:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to merge tags', details: error.message }))
        return
      }
    }
    next()
  })

  console.log('✅ Tag management API ready')
}

export default setupTagAPI
