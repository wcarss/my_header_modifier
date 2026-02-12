# Header Modifier Chrome Extension

A Chrome browser extension that allows you to modify HTTP request headers per domain via a simple popup interface.

## Features

- Per-domain header modification with auto-save
- Enable/disable headers without deleting them
- Automatically applies to all HTTP(S) requests for configured domains
- Port-aware (handles `localhost:5000` correctly)

## Screenshots

### Default state

![small screenshot of the extension on github.com with no headers active](images/default_state.png)

### With headers defined

![small screenshot of the extension on github.com with 2 headers defined, one inactive](images/with_headers_defined.png)

## Quick Start

1. Load the extension: `chrome://extensions/` → Enable Developer mode → Load unpacked
2. Use: Click extension icon → Add headers for current domain → Headers auto-save

For detailed installation and usage instructions, see [docs/README.md](docs/README.md).

## Testing

### Running Tests

The project uses Jest for testing. To run the test suite:

```bash
npm install
npm test
```

This will run all tests in the `tests/` directory:
- `tests/storage.test.js` - Tests for storage utilities
- `tests/domain.test.js` - Tests for domain extraction utilities

### Test Server

A Python test server is included for manual testing. See `server/README.md` for details.

To use the test server:

```bash
cd server
uv sync
uv run server.py
```

Then navigate to `http://localhost:5000` and configure headers in the extension popup for `localhost:5000`.

## Development

No build step required - vanilla JavaScript, load directly in Chrome.

For architecture details, technical specifications, and API documentation, see [docs/README.md](docs/README.md).

