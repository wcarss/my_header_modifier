/**
 * Tests for domain.js utilities
 */

// Mock chrome.tabs
global.chrome = {
  tabs: {
    query: jest.fn()
  }
};

const {
  extractDomain,
  getCurrentDomain
} = require('../lib/domain.js');

describe('Domain utilities', () => {
  describe('extractDomain', () => {
    it('should extract domain from HTTP URL', () => {
      expect(extractDomain('http://example.com/path')).toBe('example.com');
    });

    it('should extract domain from HTTPS URL', () => {
      expect(extractDomain('https://example.com/path')).toBe('example.com');
    });

    it('should extract domain from URL with port', () => {
      expect(extractDomain('https://example.com:8080/path')).toBe('example.com');
    });

    it('should extract domain from URL with subdomain', () => {
      expect(extractDomain('https://www.example.com/path')).toBe('www.example.com');
    });

    it('should return null for chrome:// URLs', () => {
      expect(extractDomain('chrome://settings')).toBe(null);
    });

    it('should return null for file:// URLs', () => {
      expect(extractDomain('file:///path/to/file')).toBe(null);
    });

    it('should return null for invalid URLs', () => {
      expect(extractDomain('not-a-url')).toBe(null);
    });

    it('should return null for empty string', () => {
      expect(extractDomain('')).toBe(null);
    });

    it('should return null for null/undefined', () => {
      expect(extractDomain(null)).toBe(null);
      expect(extractDomain(undefined)).toBe(null);
    });
  });

  describe('getCurrentDomain', () => {
    it('should return domain from active tab', async () => {
      chrome.tabs.query.mockResolvedValue([
        { url: 'https://example.com/page', active: true }
      ]);
      const domain = await getCurrentDomain();
      expect(domain).toBe('example.com');
      expect(chrome.tabs.query).toHaveBeenCalledWith({
        active: true,
        currentWindow: true
      });
    });

    it('should return null when no active tab', async () => {
      chrome.tabs.query.mockResolvedValue([]);
      const domain = await getCurrentDomain();
      expect(domain).toBe(null);
    });

    it('should return null when tab has no URL', async () => {
      chrome.tabs.query.mockResolvedValue([
        { active: true }
      ]);
      const domain = await getCurrentDomain();
      expect(domain).toBe(null);
    });

    it('should return null for non-HTTP(S) URLs', async () => {
      chrome.tabs.query.mockResolvedValue([
        { url: 'chrome://settings', active: true }
      ]);
      const domain = await getCurrentDomain();
      expect(domain).toBe(null);
    });

    it('should handle errors gracefully', async () => {
      chrome.tabs.query.mockRejectedValue(new Error('API error'));
      const domain = await getCurrentDomain();
      expect(domain).toBe(null);
    });
  });
});

