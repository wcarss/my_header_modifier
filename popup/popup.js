/**
 * Popup UI logic for header management
 */

let currentDomain = null;
let headers = [];
let saveTimeout = null;

// Debounce delay for auto-save (ms)
const SAVE_DELAY = 300;

/**
 * Initialize the popup
 */
async function init() {
  try {
    currentDomain = await getCurrentDomain();
    
    if (!currentDomain) {
      document.querySelector('.domain-display').textContent = 'Unable to detect domain';
      return;
    }
    
    document.querySelector('.domain-display').textContent = currentDomain;
    
    // Load headers for current domain
    headers = await getHeadersForDomain(currentDomain);
    
    renderHeaders();
  } catch (error) {
    console.error('Error initializing popup:', error);
    document.querySelector('.domain-display').textContent = 'Error loading';
  }
}

/**
 * Render the header list
 */
function renderHeaders() {
  const container = document.getElementById('headersContainer');
  const emptyState = document.getElementById('emptyState');
  
  if (headers.length === 0) {
    container.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  container.innerHTML = '';
  
  headers.forEach((header, index) => {
    const row = createHeaderRow(header, index);
    container.appendChild(row);
  });
}

/**
 * Create a header row element
 */
function createHeaderRow(header, index) {
  const row = document.createElement('div');
  row.className = 'header-row';
  
  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'header-checkbox';
  checkbox.checked = header.enabled !== false;
  checkbox.addEventListener('change', () => toggleHeader(index, checkbox.checked));
  
  // Name input
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'header-input header-name-input';
  nameInput.placeholder = 'Header name';
  nameInput.value = header.name || '';
  nameInput.addEventListener('input', () => {
    updateHeaderName(index, nameInput.value);
  });
  
  // Value input
  const valueInput = document.createElement('input');
  valueInput.type = 'text';
  valueInput.className = 'header-input header-value-input';
  valueInput.placeholder = 'Header value';
  valueInput.value = header.value || '';
  valueInput.addEventListener('input', () => {
    updateHeaderValue(index, valueInput.value);
  });
  
  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = '×';
  deleteBtn.title = 'Delete header';
  deleteBtn.addEventListener('click', () => deleteHeader(index));
  
  row.appendChild(checkbox);
  row.appendChild(nameInput);
  row.appendChild(valueInput);
  row.appendChild(deleteBtn);
  
  return row;
}

/**
 * Add a new header
 */
function addHeader() {
  headers.push({
    name: '',
    value: '',
    enabled: true
  });
  renderHeaders();
  autoSave();
}

/**
 * Delete a header
 */
function deleteHeader(index) {
  headers.splice(index, 1);
  renderHeaders();
  autoSave();
}

/**
 * Toggle header enabled state
 */
function toggleHeader(index, enabled) {
  if (headers[index]) {
    headers[index].enabled = enabled;
    autoSave();
  }
}

/**
 * Update header name
 */
function updateHeaderName(index, name) {
  if (headers[index]) {
    headers[index].name = name;
    autoSave();
  }
}

/**
 * Update header value
 */
function updateHeaderValue(index, value) {
  if (headers[index]) {
    headers[index].value = value;
    autoSave();
  }
}

/**
 * Auto-save headers with debouncing
 */
function autoSave() {
  if (!currentDomain) return;
  
  // Clear existing timeout
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }
  
  // Set new timeout
  saveTimeout = setTimeout(async () => {
    try {
      await saveHeadersForDomain(currentDomain, headers);
      console.log(`[Popup] Saved headers for ${currentDomain}:`, headers);
      // Notify background script to update rules
      // The storage.onChanged listener in background.js will handle this
      
      // Debug: Check rules after a delay
      setTimeout(async () => {
        try {
          const rules = await chrome.declarativeNetRequest.getDynamicRules();
          console.log(`[Popup] Current rules after save:`, rules);
        } catch (e) {
          console.error('[Popup] Error checking rules:', e);
        }
      }, 1000);
    } catch (error) {
      console.error('Error saving headers:', error);
    }
  }, SAVE_DELAY);
}

// Event listeners
document.addEventListener('DOMContentLoaded', init);
document.getElementById('addHeaderBtn').addEventListener('click', addHeader);

