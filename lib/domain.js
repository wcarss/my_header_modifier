/**
 * Domain extraction utilities
 */

/**
 * Extract domain from a URL string
 * Returns hostname:port if port is non-standard, otherwise just hostname
 * @param {string} url - The URL to extract domain from
 * @returns {string|null} The domain or null if invalid
 */
function extractDomain(url) {
  if (!url) return null;
  
  try {
    const urlObj = new URL(url);
    // Return null for non-HTTP(S) protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return null;
    }
    
    // For non-standard ports, include the port in the domain
    // Standard ports: 80 for http, 443 for https
    const isStandardPort = 
      (urlObj.protocol === 'http:' && (urlObj.port === '' || urlObj.port === '80')) ||
      (urlObj.protocol === 'https:' && (urlObj.port === '' || urlObj.port === '443'));
    
    if (isStandardPort) {
      return urlObj.hostname;
    } else {
      // Include port for non-standard ports (e.g., localhost:5000)
      return `${urlObj.hostname}:${urlObj.port}`;
    }
  } catch (e) {
    // Invalid URL
    return null;
  }
}

/**
 * Get the domain of the currently active tab
 * @returns {Promise<string|null>} Promise resolving to domain or null
 */
async function getCurrentDomain() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length === 0 || !tabs[0].url) {
      return null;
    }
    return extractDomain(tabs[0].url);
  } catch (e) {
    return null;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    extractDomain,
    getCurrentDomain
  };
}

