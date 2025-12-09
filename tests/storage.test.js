/**
 * Tests for storage.js utilities
 */

// Mock chrome.storage.local
global.chrome = {
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn(),
      remove: jest.fn()
    }
  }
};

const {
  getHeadersForDomain,
  saveHeadersForDomain,
  deleteHeadersForDomain
} = require('../lib/storage.js');

describe('Storage utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getHeadersForDomain', () => {
    it('should return empty array when no headers exist', async () => {
      chrome.storage.local.get.mockResolvedValue({});
      const result = await getHeadersForDomain('example.com');
      expect(result).toEqual([]);
      expect(chrome.storage.local.get).toHaveBeenCalledWith(['headers_example.com']);
    });

    it('should return headers when they exist', async () => {
      const headers = [
        { name: 'X-Custom', value: 'test', enabled: true }
      ];
      chrome.storage.local.get.mockResolvedValue({
        'headers_example.com': headers
      });
      const result = await getHeadersForDomain('example.com');
      expect(result).toEqual(headers);
    });
  });

  describe('saveHeadersForDomain', () => {
    it('should save headers with correct key format', async () => {
      const headers = [
        { name: 'X-Custom', value: 'test', enabled: true }
      ];
      chrome.storage.local.set.mockResolvedValue();
      await saveHeadersForDomain('example.com', headers);
      expect(chrome.storage.local.set).toHaveBeenCalledWith({
        'headers_example.com': headers
      });
    });
  });

  describe('deleteHeadersForDomain', () => {
    it('should remove headers with correct key format', async () => {
      chrome.storage.local.remove.mockResolvedValue();
      await deleteHeadersForDomain('example.com');
      expect(chrome.storage.local.remove).toHaveBeenCalledWith(['headers_example.com']);
    });
  });
});

