/**
 * Browser-safe Collection API
 * Uses fetch to communicate with dev API server
 */

export const collectionAPI = {
  /**
   * Get all collections (dev mode)
   */
  async getAllCollections() {
    const response = await fetch('/api/collections');
    return response.json();
  },

  /**
   * Get public collections only
   */
  async getPublicCollections() {
    const response = await fetch('/api/collections/public');
    return response.json();
  },

  /**
   * Create collection
   */
  async createCollection(data) {
    const response = await fetch('/api/collections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  /**
   * Update collection
   */
  async updateCollection(id, data) {
    const response = await fetch(`/api/collections/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  /**
   * Delete collection
   */
  async deleteCollection(id) {
    const response = await fetch(`/api/collections/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  /**
   * Get items by tag query
   */
  async getItemsByTagQuery(tagQuery) {
    const response = await fetch('/api/items/by-tag-query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tagQuery })
    });
    return response.json();
  },

  /**
   * Get collection items
   */
  async getCollectionItems(collectionId) {
    const response = await fetch(`/api/collections/${collectionId}/items`);
    return response.json();
  }
};
