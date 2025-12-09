# Header Modifier Chrome Extension

A Chrome browser extension that allows you to modify HTTP request headers per domain via a simple popup interface.

## Features

- **Per-domain header modification**: Configure different headers for different domains
- **Easy-to-use popup UI**: Simple interface accessible from the browser toolbar
- **Auto-save**: Changes are automatically saved as you type
- **Enable/disable headers**: Toggle headers on and off without deleting them
- **Automatic application**: Headers are automatically applied to all requests for configured domains

## Installation

### Development Setup

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in the top right)
4. Click "Load unpacked"
5. Select the `my_header_modifier` directory
6. The extension should now appear in your extensions list

### Building from Source

No build step is required - the extension uses vanilla JavaScript and can be loaded directly.

## Usage

1. Navigate to any website
2. Click the extension icon in your browser toolbar
3. The popup will show the current domain
4. Click "Add Header" to create a new header modification
5. Enter the header name and value in the text fields
6. Use the checkbox to enable or disable a header
7. Click the "×" button to delete a header
8. All changes are automatically saved

### Example

To add a custom header for `example.com`:

1. Navigate to `https://example.com`
2. Open the extension popup
3. Click "Add Header"
4. Enter `X-Custom-Header` in the name field
5. Enter `my-value` in the value field
6. The header will be automatically applied to all requests to `example.com`

## Project Structure

```
my_header_modifier/
├── manifest.json          # Extension manifest (Manifest V3)
├── popup/
│   ├── popup.html        # Popup UI structure
│   ├── popup.css         # Popup styling
│   └── popup.js          # Popup logic
├── background/
│   └── background.js    # Service worker for header modification
├── lib/
│   ├── storage.js       # Storage utilities
│   └── domain.js        # Domain extraction utilities
├── tests/
│   ├── storage.test.js  # Storage utility tests
│   └── domain.test.js   # Domain extraction tests
└── docs/
    └── README.md        # This file
```

## Development

### Running Tests

```bash
npm install
npm test
```

### Testing the Extension

1. Load the extension in Chrome (see Installation)
2. Open the browser console to see any errors
3. Test header modification:
   - Add headers via the popup
   - Use browser DevTools Network tab to verify headers are being sent
   - Check that headers are applied to all requests (main page, images, scripts, etc.)

## Technical Details

### Storage

Headers are stored in `chrome.storage.local` with the key format:
```
headers_<domain>
```

Each domain's headers are stored as an array of objects:
```javascript
[
  {name: "X-Custom-Header", value: "my-value", enabled: true},
  {name: "Authorization", value: "Bearer token", enabled: false}
]
```

### Header Modification

The extension uses the `declarativeNetRequest` API (Manifest V3) to modify request headers.

- Headers are applied to all HTTP(S) requests for the configured domain
- Existing headers with the same name (case-insensitive) are replaced
- New headers are added to the request
- Only enabled headers are applied
- Uses `||domain.com/` URL filter pattern for proper domain anchoring

### Permissions

The extension requires the following permissions:
- `storage`: To save header configurations
- `tabs`: To detect the current domain
- `declarativeNetRequest`: To modify request headers
- `host_permissions: ["<all_urls>"]`: To intercept all HTTP(S) requests

## Limitations

- Headers are currently scoped per-domain (all requests to that domain)
- Global headers and URL pattern matching are planned for future versions
- The extension only works with HTTP and HTTPS requests

## Future Enhancements

- Global headers (apply to all domains)
- URL pattern matching (regex or wildcards)
- Request type filtering (main page, images, XHR, etc.)
- Multiple domain management UI
- Import/export configurations

## License

This project is provided as-is for personal use.

