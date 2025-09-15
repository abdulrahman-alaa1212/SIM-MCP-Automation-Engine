/**
 * Test setup file
 * Configures global test environment
 */

import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test' });

// Set test environment
process.env['NODE_ENV'] = 'test';

// Global test timeout
jest.setTimeout(30000);

// Mock console methods in tests to reduce noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Global test utilities
(global as any).testUtils = {
  generateTestId: (): string => `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  
  createMockRequest: (overrides = {}): any => ({
    method: 'POST',
    path: '/test',
    headers: { 'x-request-id': 'test-request-id' },
    body: {},
    ip: '127.0.0.1',
    ...overrides
  }),
  
  createMockResponse: (): any => {
    const res: any = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      end: jest.fn().mockReturnThis()
    };
    return res;
  },
  
  delay: (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms))
};

// Cleanup after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global error handler for unhandled promises in tests
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

export {};