// Undo/Redo History Manager
// Manages operation history for reversible tag operations

/**
 * History manager for undo/redo functionality
 * Stores operations in memory (dev-only, resets on server restart)
 */
class HistoryManager {
  constructor(maxHistory = 50) {
    this.operations = []
    this.currentIndex = -1  // -1 means no operations yet
    this.maxHistory = maxHistory
  }

  /**
   * Add a new operation to history
   * Clears any redo history when new operation is added
   * 
   * @param {Object} operation - Operation record
   */
  addOperation(operation) {
    // Remove any operations after current index (they can't be redone anymore)
    if (this.currentIndex < this.operations.length - 1) {
      this.operations = this.operations.slice(0, this.currentIndex + 1)
    }

    // Add new operation
    this.operations.push({
      ...operation,
      id: `op_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    })

    // Move current index to new operation
    this.currentIndex = this.operations.length - 1

    // Trim history if it exceeds max size
    if (this.operations.length > this.maxHistory) {
      const overflow = this.operations.length - this.maxHistory
      this.operations = this.operations.slice(overflow)
      this.currentIndex -= overflow
    }
  }

  /**
   * Get the operation to undo
   * 
   * @returns {Object|null} Operation to undo or null if nothing to undo
   */
  getUndoOperation() {
    if (this.currentIndex < 0) {
      return null
    }

    return this.operations[this.currentIndex]
  }

  /**
   * Get the operation to redo
   * 
   * @returns {Object|null} Operation to redo or null if nothing to redo
   */
  getRedoOperation() {
    if (this.currentIndex >= this.operations.length - 1) {
      return null
    }

    return this.operations[this.currentIndex + 1]
  }

  /**
   * Mark that an undo was performed
   * Moves current index back
   */
  markUndoDone() {
    if (this.currentIndex >= 0) {
      this.currentIndex--
    }
  }

  /**
   * Mark that a redo was performed
   * Moves current index forward
   */
  markRedoDone() {
    if (this.currentIndex < this.operations.length - 1) {
      this.currentIndex++
    }
  }

  /**
   * Check if undo is available
   * 
   * @returns {boolean}
   */
  canUndo() {
    return this.currentIndex >= 0
  }

  /**
   * Check if redo is available
   * 
   * @returns {boolean}
   */
  canRedo() {
    return this.currentIndex < this.operations.length - 1
  }

  /**
   * Get operation history for UI display
   * 
   * @param {number} limit - Max number of operations to return
   * @returns {Array} Recent operations
   */
  getHistory(limit = 20) {
    const start = Math.max(0, this.operations.length - limit)
    return this.operations.slice(start).map((op, index) => ({
      id: op.id,
      type: op.type,
      timestamp: op.timestamp,
      description: this._getOperationDescription(op),
      pinsAffected: op.result?.pinsAffected || 0,
      isCurrentIndex: (start + index) === this.currentIndex,
      canNavigateTo: true
    }))
  }

  /**
   * Get human-readable description of an operation
   * 
   * @param {Object} operation - Operation record
   * @returns {string} Description
   */
  _getOperationDescription(operation) {
    const { type, data, result } = operation
    const count = result?.pinsAffected || data?.urls?.length || 0

    switch (type) {
      case 'addTags':
        const addedTags = data.tags.join(', ')
        return `Added ${data.tags.length} tag${data.tags.length > 1 ? 's' : ''} (${addedTags}) to ${count} pin${count > 1 ? 's' : ''}`
      
      case 'removeTags':
        const removedTags = data.tags.join(', ')
        return `Removed ${data.tags.length} tag${data.tags.length > 1 ? 's' : ''} (${removedTags}) from ${count} pin${count > 1 ? 's' : ''}`
      
      case 'renameTags':
        return `Renamed '${data.oldTag}' to '${data.newTag}' across ${count} pin${count > 1 ? 's' : ''}`
      
      case 'mergeTags':
        return `Merged '${data.sourceTag}' into '${data.targetTag}' (${count} pin${count > 1 ? 's' : ''})`
      
      default:
        return `Unknown operation on ${count} pin${count > 1 ? 's' : ''}`
    }
  }

  /**
   * Clear all history
   */
  clear() {
    this.operations = []
    this.currentIndex = -1
  }

  /**
   * Get current state summary
   * 
   * @returns {Object} State summary
   */
  getState() {
    return {
      totalOperations: this.operations.length,
      currentIndex: this.currentIndex,
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
      maxHistory: this.maxHistory
    }
  }
}

// Create singleton instance
const historyManager = new HistoryManager(50)

export default historyManager
