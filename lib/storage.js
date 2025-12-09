/**
 * Storage utilities for managing header configurations per domain
 */

const STORAGE_KEY_PREFIX = 'headers_';

/**
 * Get headers for a specific domain
 * @param {string} domain - The domain to get headers for
 * @returns {Promise<Array>} Promise resolving to array of header objects
 */
async function getHeadersForDomain(domain) {
  const key = `${STORAGE_KEY_PREFIX}${domain}`;
  const result = await chrome.storage.local.get([key]);
  return result[key] || [];
}

/**
 * Save headers for a specific domain
 * @param {string} domain - The domain to save headers for
 * @param {Array} headers - Array of header objects {name, value, enabled}
 * @returns {Promise<void>}
 */
async function saveHeadersForDomain(domain, headers) {
  const key = `${STORAGE_KEY_PREFIX}${domain}`;
  await chrome.storage.local.set({ [key]: headers });
}

/**
 * Delete headers for a specific domain
 * @param {string} domain - The domain to delete headers for
 * @returns {Promise<void>}
 */
async function deleteHeadersForDomain(domain) {
  const key = `${STORAGE_KEY_PREFIX}${domain}`;
  await chrome.storage.local.remove([key]);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getHeadersForDomain,
    saveHeadersForDomain,
    deleteHeadersForDomain
  };
}

