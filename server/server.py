#!/usr/bin/env python3
"""
Simple test server for testing header modifications
Logs all request methods and headers to console
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app)  # Allow CORS for testing

@app.route('/', methods=['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'])
def handle_request():
    """Handle all HTTP methods and log request details"""
    method = request.method
    headers = dict(request.headers)
    
    # Log to console
    print(f"\n{'='*60}")
    print(f"Request Method: {method}")
    print(f"Request URL: {request.url}")
    print(f"Request Headers:")
    for key, value in headers.items():
        print(f"  {key}: {value}")
    print(f"{'='*60}\n")
    
    # Return response
    return jsonify({
        'method': method,
        'headers': headers,
        'message': f'Received {method} request'
    }), 200

@app.route('/api/test', methods=['GET', 'POST', 'PATCH', 'DELETE', 'PUT'])
def api_test():
    """Alternative endpoint for testing"""
    method = request.method
    headers = dict(request.headers)
    
    # Log to console
    print(f"\n{'='*60}")
    print(f"API Request Method: {method}")
    print(f"Request URL: {request.url}")
    print(f"Request Headers:")
    for key, value in headers.items():
        print(f"  {key}: {value}")
    print(f"{'='*60}\n")
    
    return jsonify({
        'method': method,
        'headers': headers,
        'endpoint': '/api/test',
        'message': f'Received {method} request at /api/test'
    }), 200

if __name__ == '__main__':
    print("Starting test server on http://localhost:5000")
    print("Open http://localhost:5000 in your browser to test")
    print("Press Ctrl+C to stop the server\n")
    app.run(host='0.0.0.0', port=5000, debug=True)

