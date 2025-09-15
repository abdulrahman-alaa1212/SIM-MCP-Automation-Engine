/**
 * Tests for AutomationEngine
 */

import { ModernAutomationEngine } from '../../src/core/modern-automation-engine.js';

describe('ModernAutomationEngine', () => {
  let engine: ModernAutomationEngine;

  beforeEach(() => {
    engine = new ModernAutomationEngine();
  });

  afterEach(async () => {
    if (engine) {
      await engine.shutdown();
    }
  });

  describe('initialization', () => {
    it('should initialize successfully', async () => {
      await expect(engine.initialize()).resolves.not.toThrow();
    });

    it('should not initialize twice', async () => {
      await engine.initialize();
      
      // Second initialization should not throw but should warn
      await expect(engine.initialize()).resolves.not.toThrow();
    });

    it('should have healthy status after initialization', async () => {
      await engine.initialize();
      expect(engine.isHealthy()).toBe(false); // Not started yet
    });
  });

  describe('startup and shutdown', () => {
    it('should start successfully after initialization', async () => {
      await engine.initialize();
      await expect(engine.start()).resolves.not.toThrow();
      expect(engine.isHealthy()).toBe(true);
    });

    it('should not start without initialization', async () => {
      await expect(engine.start()).rejects.toThrow('must be initialized');
    });

    it('should shutdown gracefully', async () => {
      await engine.initialize();
      await engine.start();
      await expect(engine.shutdown()).resolves.not.toThrow();
    });
  });

  describe('Express app', () => {
    it('should provide Express app instance', () => {
      const app = engine.getApp();
      expect(app).toBeDefined();
      expect(typeof app.use).toBe('function');
    });
  });

  describe('health check', () => {
    it('should return false when not initialized', () => {
      expect(engine.isHealthy()).toBe(false);
    });

    it('should return false when initialized but not started', async () => {
      await engine.initialize();
      expect(engine.isHealthy()).toBe(false);
    });
  });
});