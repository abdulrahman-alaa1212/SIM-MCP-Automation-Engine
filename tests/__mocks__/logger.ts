/**
 * Mock logger for testing
 */

export const logger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn()
};

export const loggers = {
  system: jest.fn(),
  api: jest.fn(),
  mcp: jest.fn(),
  agent: jest.fn(),
  workflow: jest.fn(),
  security: jest.fn(),
  performance: jest.fn(),
  error: jest.fn()
};

export default logger;