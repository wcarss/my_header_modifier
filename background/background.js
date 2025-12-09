/**
 * Background service worker for intercepting and modifying request headers
 * Uses declarativeNetRequest API (Manifest V3)
 */

const STORAGE_KEY_PREFIX = "headers_";
const RULE_ID_PREFIX = 1000; // Start rule IDs at 1000 to avoid conflicts
let domainToRuleIdMap = new Map(); // Track domain to rule ID mapping

/**
 * Generate a stable rule ID for a domain
 */
function getRuleIdForDomain(domain) {
  if (!domainToRuleIdMap.has(domain)) {
    // Generate a hash from domain string
    let hash = 0;
    for (let i = 0; i < domain.length; i++) {
      const char = domain.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    const ruleId = RULE_ID_PREFIX + (Math.abs(hash) % 900000); // Use range 1000-901000
    domainToRuleIdMap.set(domain, ruleId);
  }
  return domainToRuleIdMap.get(domain);
}

/**
 * Load headers for a domain from storage
 */
async function loadHeadersForDomain(domain) {
  const key = `${STORAGE_KEY_PREFIX}${domain}`;
  const result = await chrome.storage.local.get([key]);
  return result[key] || [];
}

/**
 * Extract domain from URL
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return null;
    }
    return urlObj.hostname;
  } catch (e) {
    return null;
  }
}

/**
 * Convert headers array to declarativeNetRequest format
 */
function createHeaderModificationRule(domain, headers) {
  const enabledHeaders = headers.filter((h) => h.enabled && h.name && h.value);

  if (enabledHeaders.length === 0) {
    return null;
  }

  // Map headers - header names should be lowercase for declarativeNetRequest
  const requestHeaders = enabledHeaders.map((header) => ({
    header: header.name.toLowerCase(),
    operation: "set",
    value: header.value,
  }));

  console.log(
    `[Header Modifier] Creating rule for ${domain} with headers:`,
    requestHeaders
  );

  // Use urlFilter with proper anchoring to match requests to this domain
  // According to Chrome docs: ||domain.com/ matches all paths and all subdomains
  // The || prefix ensures we match the domain, not domains in query parameters
  // The trailing / anchors it properly
  let urlFilter;
  if (domain.includes(":")) {
    // Domain has port (e.g., localhost:5000)
    const [host, port] = domain.split(":");
    urlFilter = `||${host}:${port}/`;
  } else {
    // Regular domain - ||domain.com/ matches domain and all subdomains
    urlFilter = `||${domain}/`;
  }

  return {
    id: getRuleIdForDomain(domain),
    priority: 1,
    action: {
      type: "modifyHeaders",
      requestHeaders: requestHeaders,
    },
    condition: {
      urlFilter: urlFilter,
      resourceTypes: [
        "main_frame",
        "sub_frame",
        "stylesheet",
        "script",
        "image",
        "font",
        "object",
        "xmlhttprequest",
        "ping",
        "csp_report",
        "media",
        "websocket",
        "webtransport",
        "webbundle",
        "other",
      ],
    },
  };
}

/**
 * Update declarativeNetRequest rules for a domain
 */
async function updateRulesForDomain(domain) {
  try {
    const headers = await loadHeadersForDomain(domain);
    console.log(
      `[Header Modifier] Updating rules for domain: ${domain}`,
      headers
    );

    const rule = createHeaderModificationRule(domain, headers);

    // Get existing rules
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();

    // Find and remove existing rule for this domain
    const domainRuleId = getRuleIdForDomain(domain);
    const rulesToRemove = existingRules
      .filter((r) => r.id === domainRuleId)
      .map((r) => r.id);

    if (rulesToRemove.length > 0) {
      console.log(
        `[Header Modifier] Removing existing rules for ${domain}:`,
        rulesToRemove
      );
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: rulesToRemove,
      });
    }

    // Add new rule if there are enabled headers
    if (rule) {
      console.log(
        `[Header Modifier] Adding rule for ${domain}:`,
        JSON.stringify(rule, null, 2)
      );
      try {
        await chrome.declarativeNetRequest.updateDynamicRules({
          addRules: [rule],
        });
        console.log(`[Header Modifier] Rule added successfully for ${domain}`);

        // Verify the rule was added
        const verifyRules =
          await chrome.declarativeNetRequest.getDynamicRules();
        const addedRule = verifyRules.find((r) => r.id === rule.id);
        if (addedRule) {
          console.log(
            `[Header Modifier] Verified rule exists:`,
            JSON.stringify(addedRule, null, 2)
          );
        } else {
          console.error(
            `[Header Modifier] WARNING: Rule was not found after adding!`
          );
        }
      } catch (error) {
        console.error(`[Header Modifier] Error adding rule:`, error);
        // Check if it's a validation error
        if (error.message) {
          console.error(`[Header Modifier] Error details:`, error.message);
        }
      }
    } else {
      console.log(
        `[Header Modifier] No enabled headers for ${domain}, skipping rule creation`
      );
    }
  } catch (error) {
    console.error(
      `[Header Modifier] Error updating rules for ${domain}:`,
      error
    );
  }
}

/**
 * Update all rules from storage
 */
async function updateAllRules() {
  const allData = await chrome.storage.local.get(null);
  const domains = [];

  Object.keys(allData).forEach((key) => {
    if (key.startsWith(STORAGE_KEY_PREFIX)) {
      const domain = key.substring(STORAGE_KEY_PREFIX.length);
      domains.push(domain);
    }
  });

  // Update rules for each domain
  for (const domain of domains) {
    await updateRulesForDomain(domain);
  }
}

/**
 * Listen for storage changes to update rules
 */
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== "local") return;

  console.log("[Header Modifier] Storage changed:", changes);

  const domainsToUpdate = new Set();

  Object.keys(changes).forEach((key) => {
    if (key.startsWith(STORAGE_KEY_PREFIX)) {
      const domain = key.substring(STORAGE_KEY_PREFIX.length);
      domainsToUpdate.add(domain);
      console.log(`[Header Modifier] Detected change for domain: ${domain}`);
    }
  });

  // Update rules for changed domains
  for (const domain of domainsToUpdate) {
    await updateRulesForDomain(domain);
  }
});

/**
 * Initialize: load all headers and create rules
 */
async function initialize() {
  // Rebuild domain to rule ID map from existing rules
  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  existingRules.forEach((rule) => {
    // Handle both domains and urlFilter conditions
    if (rule.condition) {
      if (rule.condition.domains && rule.condition.domains.length > 0) {
        domainToRuleIdMap.set(rule.condition.domains[0], rule.id);
      } else if (rule.condition.urlFilter) {
        // Extract domain from urlFilter like "*://example.com/*"
        const match = rule.condition.urlFilter.match(/\*:\/\/([^\/\*]+)/);
        if (match && match[1]) {
          domainToRuleIdMap.set(match[1], rule.id);
        }
      }
    }
  });

  await updateAllRules();
}

// Initialize on service worker startup
initialize();

// Debug function to check current rules (can be called from console)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getRules") {
    chrome.declarativeNetRequest.getDynamicRules().then((rules) => {
      sendResponse({ rules });
    });
    return true; // Will respond asynchronously
  }
  if (request.action === "refreshRules") {
    updateAllRules().then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});
