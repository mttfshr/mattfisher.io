// History API Routes
// Undo/redo endpoints for tag operations

import path from 'path'
import {
  updatePinsInFile
} from './modules/tagOperations.js'
import historyManager from './modules/historyManager.js'

const PINS_DIR = path.resolve(process.cwd(), 'docs/pins')

/**
 * Restore pins to their original state
 * Used for undo operations
 */
async function restorePinsState(originalState) {
  // Group by file
  const pinsByFile = {}
  
  originalState.forEach(pinState => {
    const filePath = pinState.filePath
    if (!pinsByFile[filePath]) {
      pinsByFile[filePath] = []
    }
    // Restore complete pin state including all fields
    pinsByFile[filePath].push({
      url: pinState.url,
      title: pinState.title,
      tags: pinState.tags,
      collections: pinState.collections || [],
      listMarker: pinState.listMarker || '- ',
      lineNumber: pinState.lineNumber,
      filePath: pinState.filePath,
      originalLine: pinState.originalLine
    })
  })

  // Update each file
  const filesModified = []
  for (const [filePath, pins] of Object.entries(pinsByFile)) {
    await updatePinsInFile(filePath, pins)
    filesModified.push(path.basename(filePath))
  }

  return filesModified
}

/**
 * Setup history/undo/redo API routes
 * @param {Object} server - Vite dev server instance
 */
export function setupHistoryAPI(server) {
  console.log('⏮️  Setting up history/undo/redo API...')

  // Middleware to parse JSON bodies
  server.middlewares.use('/api/admin/undo', (req, res, next) => {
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

  server.middlewares.use('/api/admin/redo', (req, res, next) => {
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

  // Undo last operation
  server.middlewares.use('/api/admin/undo', async (req, res, next) => {
    if (req.method === 'POST') {
      try {
        const operation = historyManager.getUndoOperation()

        if (!operation) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Nothing to undo' }))
          return
        }

        // Restore original state
        const filesModified = await restorePinsState(operation.reverse.originalState)

        // Mark undo done
        historyManager.markUndoDone()

        // Trigger VitePress reload
        server.ws.send({ type: 'full-reload' })

        // Send success response
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          success: true,
          undoneOperation: {
            id: operation.id,
            type: operation.type,
            description: historyManager._getOperationDescription(operation),
            pinsAffected: operation.result.pinsAffected
          },
          filesModified,
          canUndo: historyManager.canUndo(),
          canRedo: historyManager.canRedo()
        }))
        return
      } catch (error) {
        console.error('Error during undo:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to undo operation', details: error.message }))
        return
      }
    }
    next()
  })

  // Redo last undone operation
  server.middlewares.use('/api/admin/redo', async (req, res, next) => {
    if (req.method === 'POST') {
      try {
        const operation = historyManager.getRedoOperation()

        if (!operation) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'Nothing to redo' }))
          return
        }

        // Reapply the operation by restoring to the "after" state
        // We need to re-execute the operation
        // For now, we'll use a simpler approach: store both before and after states

        res.statusCode = 501
        res.end(JSON.stringify({ 
          error: 'Redo not yet implemented',
          message: 'Phase 1.3 will add full redo support'
        }))
        return
      } catch (error) {
        console.error('Error during redo:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to redo operation', details: error.message }))
        return
      }
    }
    next()
  })

  // Get operation history
  server.middlewares.use('/api/admin/history', async (req, res, next) => {
    if (req.method === 'GET') {
      try {
        const limit = parseInt(req.url.split('?limit=')[1]) || 20
        const history = historyManager.getHistory(limit)
        const state = historyManager.getState()

        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({
          operations: history,
          state,
          canUndo: historyManager.canUndo(),
          canRedo: historyManager.canRedo()
        }))
        return
      } catch (error) {
        console.error('Error getting history:', error)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Failed to get history', details: error.message }))
        return
      }
    }
    next()
  })

  console.log('✅ History/undo/redo API ready')
}

export default setupHistoryAPI
