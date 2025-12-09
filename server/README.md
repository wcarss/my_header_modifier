# Test Server

Simple Python server for testing the Header Modifier extension.

## Setup

1. Install dependencies using uv:
```bash
uv sync
```

This will install all dependencies specified in `pyproject.toml`.

## Running the Server

Using uv:
```bash
uv run server.py
```

Or if you prefer to use the virtual environment directly:
```bash
uv run python server.py
```

The server will start on `http://localhost:5000`

## Usage

1. Start the server
2. Open `http://localhost:5000` in your browser
3. Configure headers in the extension popup for `localhost:5000` (note: include the port!)
4. Click the buttons on the page to make requests
5. Check the server console or the page itself to see the request method and headers

The server logs all incoming requests with their methods and headers to the console.

## Development

The project uses `pyproject.toml` for dependency management. To add new dependencies:

```bash
uv add <package-name>
```

To update dependencies:
```bash
uv sync --upgrade
```

