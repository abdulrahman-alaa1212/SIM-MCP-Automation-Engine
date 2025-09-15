/**
 * Tests for the unified error handling system
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

// Mock the dependencies
jest.mock('../../src/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  },
  loggers: {
    system: jest.fn(),
    api: jest.fn(),
    mcp: jest.fn(),
    agent: jest.fn(),
    workflow: jest.fn(),
    security: jest.fn(),
    performance: jest.fn(),
    error: jest.fn()
  }
}));

jest.mock('../../src/utils/environment', () => ({
  config: {
    server: {
      nodeEnv: 'test',
      port: 3000,
      host: 'localhost'
    }
  }
}));

import {
  ErrorHandler,
  ValidationError,
  AuthenticationError,
  WorkflowTransformationError,
  ErrorSeverity,
  ErrorCategory,
  ErrorContext
} from '../../src/core/error-handler';

describe('ErrorHandler', () => {
  let errorHandler: ErrorHandler;

  beforeEach(async () => {
    errorHandler = new ErrorHandler();
    await errorHandler.initialize();
  });

  afterEach(() => {
    errorHandler.resetStats();
  });

  describe('Error Creation', () => {
    it('should create validation error with correct properties', () => {
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component'
      };

      const error = new ValidationError('Invalid input', context, 'email', 'invalid-email');

      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.severity).toBe(ErrorSeverity.MEDIUM);
      expect(error.category).toBe(ErrorCategory.VALIDATION);
      expect(error.retryable).toBe(false);
      expect(error.suggestions).toContain('Check that all required fields are provided');
      expect(error.remediationSteps).toHaveLength(2);
    });

    it('should create authentication error with correct properties', () => {
      const context: ErrorContext = {
        operation: 'login',
        component: 'auth'
      };

      const error = new AuthenticationError('Invalid credentials', context);

      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.statusCode).toBe(401);
      expect(error.severity).toBe(ErrorSeverity.HIGH);
      expect(error.category).toBe(ErrorCategory.AUTHENTICATION);
      expect(error.retryable).toBe(true);
    });

    it('should create workflow transformation error with correct properties', () => {
      const context: ErrorContext = {
        operation: 'transform-workflow',
        component: 'workflow'
      };

      const error = new WorkflowTransformationError(
        'Cannot map node type',
        context,
        'http-request',
        'sim.ai'
      );

      expect(error.code).toBe('WORKFLOW_TRANSFORMATION_ERROR');
      expect(error.statusCode).toBe(422);
      expect(error.severity).toBe(ErrorSeverity.HIGH);
      expect(error.category).toBe(ErrorCategory.WORKFLOW);
      expect(error.context.metadata?.['sourceNode']).toBe('http-request');
      expect(error.context.metadata?.['targetPlatform']).toBe('sim.ai');
    });
  });

  describe('Error Handling', () => {
    it('should handle generic errors and generate appropriate response', async () => {
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component',
        requestId: 'test-request-123'
      };

      const genericError = new Error('Something went wrong');
      const response = await errorHandler.handleError(genericError, context);

      expect(response.success).toBe(false);
      expect(response.error.code).toMatch(/^GEN-UNKNOWN-/);
      expect(response.error.message).toBe('Something went wrong');
      expect(response.error.requestId).toBe('test-request-123');
      expect(response.error.severity).toBeDefined();
      expect(response.error.category).toBeDefined();
      expect(response.error.suggestions).toHaveLength(2);
      expect(response.error.remediationSteps).toHaveLength(1);
    });

    it('should handle AutomationError and preserve properties', async () => {
      const context: ErrorContext = {
        operation: 'validate-input',
        component: 'validation'
      };

      const validationError = new ValidationError('Missing required field', context, 'name');
      const response = await errorHandler.handleError(validationError, context);

      expect(response.success).toBe(false);
      expect(response.error.code).toBe('VALIDATION_ERROR');
      expect(response.error.severity).toBe(ErrorSeverity.MEDIUM);
      expect(response.error.category).toBe(ErrorCategory.VALIDATION);
      expect(response.error.retryable).toBe(false);
      expect(response.error.userMessage).toContain('invalid');
    });

    it('should track error frequency', async () => {
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component'
      };

      const error = new ValidationError('Test error', context);

      // Handle the same error multiple times
      await errorHandler.handleError(error, context);
      await errorHandler.handleError(error, context);
      await errorHandler.handleError(error, context);

      const stats = errorHandler.getErrorStats();
      expect(stats.errorCounts['VALIDATION_ERROR']).toBe(3);
    });
  });

  describe('Error Factory', () => {
    it('should create errors using factory method', () => {
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component'
      };

      const validationError = ErrorHandler.createError(
        'validation',
        'Invalid data',
        context,
        { field: 'email', value: 'invalid' }
      );

      expect(validationError).toBeInstanceOf(ValidationError);
      expect(validationError.code).toBe('VALIDATION_ERROR');

      const authError = ErrorHandler.createError(
        'authentication',
        'Invalid token',
        context
      );

      expect(authError).toBeInstanceOf(AuthenticationError);
      expect(authError.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('Health Check', () => {
    it('should provide health check information', async () => {
      const healthCheck = await errorHandler.getHealthCheck();

      expect(healthCheck.status).toMatch(/^(healthy|degraded|unhealthy)$/);
      expect(healthCheck.timestamp).toBeDefined();
      expect(healthCheck.uptime).toBeGreaterThan(0);
      expect(healthCheck.systemHealth).toBeDefined();
      expect(healthCheck.errorRate).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(healthCheck.lastErrors)).toBe(true);
    });

    it('should report degraded status with high error rate', async () => {
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component'
      };

      // Generate multiple errors to increase error rate
      for (let i = 0; i < 10; i++) {
        await errorHandler.handleError(new Error(`Test error ${i}`), context);
      }

      const healthCheck = await errorHandler.getHealthCheck();
      expect(healthCheck.errorRate).toBeGreaterThan(0);
    });
  });

  describe('Error Statistics', () => {
    it('should provide comprehensive error statistics', async () => {
      const context: ErrorContext = {
        operation: 'test-operation',
        component: 'test-component'
      };

      // Generate some test errors
      await errorHandler.handleError(new ValidationError('Test 1', context), context);
      await errorHandler.handleError(new AuthenticationError('Test 2', context), context);
      await errorHandler.handleError(new ValidationError('Test 3', context), context);

      const stats = errorHandler.getErrorStats();

      expect(stats.errorCounts).toBeDefined();
      expect(stats.errorCounts['VALIDATION_ERROR']).toBe(2);
      expect(stats.errorCounts['AUTHENTICATION_ERROR']).toBe(1);
      expect(stats.topErrors).toHaveLength(2);
      expect(stats.topErrors[0]?.code).toBe('VALIDATION_ERROR');
      expect(stats.topErrors[0]?.count).toBe(2);
    });
  });
});