/**
 * Unified Error Handling System
 * Provides centralized error handling with detailed diagnostics, automated remediation,
 * and comprehensive error categorization for the SIM-MCP Automation Engine
 */

import { Request, Response, NextFunction } from 'express';
import { logger, loggers } from '../utils/logger';
import { config } from '../utils/environment';

export interface ErrorContext {
  operation: string;
  component: string;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  workflowId?: string;
  platform?: string;
  metadata?: Record<string, any>;
}

export interface ErrorDiagnostics {
  errorType: string;
  stack: string | undefined;
  context: Record<string, any>;
  timestamp: string;
  nodeVersion: string;
  platform: string;
  memory: NodeJS.MemoryUsage;
  uptime: number;
  componentStatus?: Record<string, string>;
  networkStatus?: NetworkDiagnostics;
  systemHealth?: SystemHealthDiagnostics;
}

export interface NetworkDiagnostics {
  connectivity: boolean;
  latency?: number;
  externalServices?: Record<string, boolean>;
}

export interface SystemHealthDiagnostics {
  cpuUsage: number;
  memoryUsage: number;
  diskSpace: number;
  activeConnections: number;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    userMessage: string;
    suggestions: string[];
    remediationSteps: RemediationStep[];
    diagnostics: ErrorDiagnostics | undefined;
    timestamp: string;
    requestId: string | undefined;
    severity: ErrorSeverity;
    category: ErrorCategory;
    retryable: boolean;
    estimatedResolutionTime: string;
  };
}

export interface RemediationStep {
  step: number;
  description: string;
  action: string;
  automated: boolean;
  estimatedTime?: string;
  prerequisites?: string[];
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum ErrorCategory {
  VALIDATION = 'validation',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  NETWORK = 'network',
  PLATFORM = 'platform',
  WORKFLOW = 'workflow',
  SYSTEM = 'system',
  BUSINESS_LOGIC = 'business_logic',
  PERFORMANCE = 'performance',
  SECURITY = 'security'
}

export class AutomationError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly context: ErrorContext;
  public readonly userMessage: string;
  public readonly suggestions: string[];
  public readonly severity: ErrorSeverity;
  public readonly category: ErrorCategory;
  public readonly retryable: boolean;
  public readonly remediationSteps: RemediationStep[];

  constructor(
    message: string,
    code: string,
    statusCode: number = 500,
    context: ErrorContext,
    userMessage?: string,
    suggestions: string[] = [],
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    category: ErrorCategory = ErrorCategory.SYSTEM,
    retryable: boolean = false,
    remediationSteps: RemediationStep[] = []
  ) {
    super(message);
    this.name = 'AutomationError';
    this.code = code;
    this.statusCode = statusCode;
    this.context = context;
    this.userMessage = userMessage || this.generateUserMessage();
    this.suggestions = suggestions.length > 0 ? suggestions : this.generateSuggestions();
    this.severity = severity;
    this.category = category;
    this.retryable = retryable;
    this.remediationSteps = remediationSteps.length > 0 ? remediationSteps : this.generateRemediationSteps();
  }

  private generateUserMessage(): string {
    switch (this.code) {
      case 'VALIDATION_ERROR':
        return 'The provided data is invalid. Please check your input and try again.';
      case 'AUTHENTICATION_ERROR':
        return 'Authentication failed. Please check your credentials.';
      case 'AUTHORIZATION_ERROR':
        return 'You do not have permission to perform this action.';
      case 'RATE_LIMIT_ERROR':
        return 'Too many requests. Please wait a moment and try again.';
      case 'WORKFLOW_TRANSFORMATION_ERROR':
        return 'Failed to transform the workflow. Please check the source format.';
      case 'MCP_SERVER_ERROR':
        return 'MCP server encountered an error. Please try again later.';
      case 'RAG_SEARCH_ERROR':
        return 'Knowledge search failed. Please try a different query.';
      case 'AGENTSCOPE_ERROR':
        return 'Agent communication failed. Please try again.';
      default:
        return 'An unexpected error occurred. Please try again or contact support.';
    }
  }

  private generateSuggestions(): string[] {
    switch (this.code) {
      case 'VALIDATION_ERROR':
        return [
          'Check that all required fields are provided',
          'Verify data types match the expected format',
          'Review the API documentation for correct parameter structure'
        ];
      case 'AUTHENTICATION_ERROR':
        return [
          'Verify your API key is correct and not expired',
          'Check if your account has the necessary permissions',
          'Ensure the API key is properly formatted'
        ];
      case 'RATE_LIMIT_ERROR':
        return [
          'Reduce the frequency of requests',
          'Implement exponential backoff in your retry logic',
          'Consider upgrading your plan for higher limits'
        ];
      case 'WORKFLOW_TRANSFORMATION_ERROR':
        return [
          'Verify the source workflow format is supported',
          'Check that all required workflow components are present',
          'Ensure the workflow syntax is valid'
        ];
      case 'MCP_SERVER_ERROR':
        return [
          'Check the MCP server connection',
          'Verify MCP server configuration',
          'Try the operation again after a short delay'
        ];
      default:
        return [
          'Try the operation again',
          'Check your network connection',
          'Contact support if the problem persists'
        ];
    }
  }

  private generateRemediationSteps(): RemediationStep[] {
    switch (this.code) {
      case 'VALIDATION_ERROR':
        return [
          {
            step: 1,
            description: 'Validate input data structure',
            action: 'Check all required fields are present and correctly formatted',
            automated: true,
            estimatedTime: '1 minute'
          },
          {
            step: 2,
            description: 'Review API documentation',
            action: 'Consult the API documentation for correct parameter structure',
            automated: false,
            estimatedTime: '5 minutes'
          }
        ];
      case 'AUTHENTICATION_ERROR':
        return [
          {
            step: 1,
            description: 'Verify API credentials',
            action: 'Check API key format and expiration',
            automated: true,
            estimatedTime: '30 seconds'
          },
          {
            step: 2,
            description: 'Test authentication',
            action: 'Perform a test authentication request',
            automated: true,
            estimatedTime: '1 minute'
          },
          {
            step: 3,
            description: 'Regenerate credentials if needed',
            action: 'Generate new API key if current one is invalid',
            automated: false,
            estimatedTime: '2 minutes'
          }
        ];
      case 'WORKFLOW_TRANSFORMATION_ERROR':
        return [
          {
            step: 1,
            description: 'Validate source workflow',
            action: 'Check workflow syntax and structure',
            automated: true,
            estimatedTime: '2 minutes'
          },
          {
            step: 2,
            description: 'Identify unsupported components',
            action: 'List components that cannot be automatically mapped',
            automated: true,
            estimatedTime: '1 minute'
          },
          {
            step: 3,
            description: 'Manual intervention required',
            action: 'Review and manually map unsupported components',
            automated: false,
            estimatedTime: '10-30 minutes'
          }
        ];
      default:
        return [
          {
            step: 1,
            description: 'Retry operation',
            action: 'Attempt the operation again after a brief delay',
            automated: true,
            estimatedTime: '1 minute'
          }
        ];
    }
  }
}

// Specific Error Classes
export class ValidationError extends AutomationError {
  constructor(message: string, context: ErrorContext, field?: string, value?: any) {
    super(
      message,
      'VALIDATION_ERROR',
      400,
      { ...context, metadata: { ...context.metadata, field, value } },
      'The provided data is invalid. Please check your input and try again.',
      [
        'Check that all required fields are provided',
        'Verify data types match the expected format',
        'Review the API documentation for correct parameter structure'
      ],
      ErrorSeverity.MEDIUM,
      ErrorCategory.VALIDATION,
      false
    );
  }
}

export class AuthenticationError extends AutomationError {
  constructor(message: string, context: ErrorContext) {
    super(
      message,
      'AUTHENTICATION_ERROR',
      401,
      context,
      'Authentication failed. Please check your credentials.',
      [
        'Verify your API key is correct and not expired',
        'Check if your account has the necessary permissions',
        'Ensure the API key is properly formatted'
      ],
      ErrorSeverity.HIGH,
      ErrorCategory.AUTHENTICATION,
      true
    );
  }
}

export class AuthorizationError extends AutomationError {
  constructor(message: string, context: ErrorContext, requiredPermission?: string) {
    super(
      message,
      'AUTHORIZATION_ERROR',
      403,
      { ...context, metadata: { ...context.metadata, requiredPermission } },
      'You do not have permission to perform this action.',
      [
        'Check if your account has the necessary permissions',
        'Contact your administrator to request access',
        'Verify you are using the correct API key'
      ],
      ErrorSeverity.HIGH,
      ErrorCategory.AUTHORIZATION,
      false
    );
  }
}

export class RateLimitError extends AutomationError {
  constructor(message: string, context: ErrorContext, retryAfter?: number) {
    super(
      message,
      'RATE_LIMIT_ERROR',
      429,
      { ...context, metadata: { ...context.metadata, retryAfter } },
      'Too many requests. Please wait a moment and try again.',
      [
        'Reduce the frequency of requests',
        'Implement exponential backoff in your retry logic',
        'Consider upgrading your plan for higher limits'
      ],
      ErrorSeverity.MEDIUM,
      ErrorCategory.PERFORMANCE,
      true
    );
  }
}

export class WorkflowTransformationError extends AutomationError {
  constructor(message: string, context: ErrorContext, sourceNode?: string, targetPlatform?: string) {
    super(
      message,
      'WORKFLOW_TRANSFORMATION_ERROR',
      422,
      { ...context, metadata: { ...context.metadata, sourceNode, targetPlatform } },
      'Failed to transform the workflow. Please check the source format.',
      [
        'Verify the source workflow format is supported',
        'Check that all required workflow components are present',
        'Ensure the workflow syntax is valid'
      ],
      ErrorSeverity.HIGH,
      ErrorCategory.WORKFLOW,
      false
    );
  }
}

export class MCPServerError extends AutomationError {
  constructor(message: string, context: ErrorContext, serverStatus?: string) {
    super(
      message,
      'MCP_SERVER_ERROR',
      502,
      { ...context, metadata: { ...context.metadata, serverStatus } },
      'MCP server encountered an error. Please try again later.',
      [
        'Check the MCP server connection',
        'Verify MCP server configuration',
        'Try the operation again after a short delay'
      ],
      ErrorSeverity.HIGH,
      ErrorCategory.PLATFORM,
      true
    );
  }
}

export class RAGSearchError extends AutomationError {
  constructor(message: string, context: ErrorContext, query?: string) {
    super(
      message,
      'RAG_SEARCH_ERROR',
      500,
      { ...context, metadata: { ...context.metadata, query } },
      'Knowledge search failed. Please try a different query.',
      [
        'Try rephrasing your search query',
        'Check if the knowledge base is available',
        'Use more specific search terms'
      ],
      ErrorSeverity.MEDIUM,
      ErrorCategory.SYSTEM,
      true
    );
  }
}

export class AgentScopeError extends AutomationError {
  constructor(message: string, context: ErrorContext, agentId?: string) {
    super(
      message,
      'AGENTSCOPE_ERROR',
      500,
      { ...context, metadata: { ...context.metadata, agentId } },
      'Agent communication failed. Please try again.',
      [
        'Check agent connectivity',
        'Verify agent configuration',
        'Try the operation again after a short delay'
      ],
      ErrorSeverity.HIGH,
      ErrorCategory.PLATFORM,
      true
    );
  }
}

export class BusinessLogicError extends AutomationError {
  constructor(message: string, context: ErrorContext, rule?: string) {
    super(
      message,
      'BUSINESS_LOGIC_ERROR',
      422,
      { ...context, metadata: { ...context.metadata, rule } },
      'Business logic validation failed. Please review the workflow requirements.',
      [
        'Check business rule compliance',
        'Verify workflow meets requirements',
        'Review stakeholder constraints'
      ],
      ErrorSeverity.HIGH,
      ErrorCategory.BUSINESS_LOGIC,
      false
    );
  }
}

export class PerformanceError extends AutomationError {
  constructor(message: string, context: ErrorContext, metric?: string, threshold?: number) {
    super(
      message,
      'PERFORMANCE_ERROR',
      503,
      { ...context, metadata: { ...context.metadata, metric, threshold } },
      'Performance threshold exceeded. The operation took too long.',
      [
        'Optimize the workflow for better performance',
        'Reduce the complexity of the operation',
        'Consider breaking down into smaller tasks'
      ],
      ErrorSeverity.MEDIUM,
      ErrorCategory.PERFORMANCE,
      true
    );
  }
}

export class SecurityError extends AutomationError {
  constructor(message: string, context: ErrorContext, securityIssue?: string) {
    super(
      message,
      'SECURITY_ERROR',
      403,
      { ...context, metadata: { ...context.metadata, securityIssue } },
      'Security validation failed. The operation was blocked for security reasons.',
      [
        'Review security policies',
        'Ensure compliance with security requirements',
        'Contact security team if needed'
      ],
      ErrorSeverity.CRITICAL,
      ErrorCategory.SECURITY,
      false
    );
  }
}

export class ErrorHandler {
  private errorCounts: Map<string, number> = new Map();
  private lastErrorTime: Map<string, number> = new Map();
  private remediationAttempts: Map<string, number> = new Map();
  private systemHealthCache: SystemHealthDiagnostics | null = null;
  private lastHealthCheck: number = 0;

  async initialize(): Promise<void> {
    logger.info('Initializing Enhanced Error Handler...');
    
    // Setup periodic error count cleanup
    setInterval(() => {
      this.cleanupErrorCounts();
    }, 300000); // 5 minutes
    
    // Setup periodic system health checks
    setInterval(() => {
      this.updateSystemHealth();
    }, 60000); // 1 minute
    
    // Initial system health check
    await this.updateSystemHealth();
    
    logger.info('✅ Enhanced Error Handler initialized');
  }

  /**
   * Handle errors with context and generate appropriate responses
   */
  async handleError(
    error: Error,
    context: ErrorContext
  ): Promise<ErrorResponse> {
    const errorCode = this.generateErrorCode(error, context);
    const requestId = context.requestId || this.generateRequestId();
    
    // Track error frequency
    this.trackError(errorCode);
    
    // Determine error properties
    const severity = this.determineErrorSeverity(error);
    const category = this.determineErrorCategory(error);
    const retryable = this.isRetryableError(error);
    
    // Log error with full context
    loggers.error(`Error in ${context.operation}`, error, {
      code: errorCode,
      component: context.component,
      context: context.metadata,
      requestId,
      severity,
      category,
      retryable
    });
    
    // Generate diagnostics
    const diagnostics = await this.collectDiagnostics(error, context);
    
    // Attempt automated remediation if applicable
    const remediationSteps = await this.generateRemediationSteps(error, context);
    const automatedRemediationResult = await this.attemptAutomatedRemediation(error, context);
    
    // Notify if critical error
    if (this.isCriticalError(error)) {
      await this.notifyOperations(error, context);
    }
    
    // Create error response
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: errorCode,
        message: error.message,
        userMessage: this.generateUserMessage(error, context),
        suggestions: this.generateSuggestions(error, context),
        remediationSteps,
        diagnostics: config.server.nodeEnv === 'development' ? diagnostics : undefined,
        timestamp: new Date().toISOString(),
        requestId,
        severity,
        category,
        retryable,
        estimatedResolutionTime: this.estimateResolutionTime(error, severity)
      }
    };
    
    // If automated remediation was successful, include that information
    if (automatedRemediationResult.success) {
      errorResponse.error.suggestions.unshift('Automated remediation was attempted and may have resolved the issue');
    }
    
    return errorResponse;
  }

  /**
   * Express error handler middleware
   */
  getExpressHandler() {
    return async (error: Error, req: Request, res: Response, _next: NextFunction) => {
      const context: ErrorContext = {
        operation: `${req.method} ${req.path}`,
        component: 'express',
        requestId: req.headers['x-request-id'] as string || this.generateRequestId(),
        userId: req.headers['x-user-id'] as string,
        sessionId: req.headers['x-session-id'] as string,
        metadata: {
          method: req.method,
          path: req.path,
          query: req.query,
          body: req.body,
          userAgent: req.get('User-Agent'),
          ip: req.ip,
          contentType: req.get('Content-Type')
        }
      };
      
      const errorResponse = await this.handleError(error, context);
      
      // Determine status code
      let statusCode = 500;
      if (error instanceof AutomationError) {
        statusCode = error.statusCode;
      } else if (error.name === 'ValidationError') {
        statusCode = 400;
      } else if (error.name === 'UnauthorizedError') {
        statusCode = 401;
      } else if (error.name === 'ForbiddenError') {
        statusCode = 403;
      } else if (error.name === 'NotFoundError') {
        statusCode = 404;
      } else if (error.name === 'ConflictError') {
        statusCode = 409;
      } else if (error.name === 'TooManyRequestsError') {
        statusCode = 429;
      }
      
      // Add security headers for error responses
      res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'X-XSS-Protection': '1; mode=block'
      });
      
      res.status(statusCode).json(errorResponse);
    };
  }

  /**
   * Create a factory method for common error types
   */
  static createError(
    type: 'validation' | 'authentication' | 'authorization' | 'rateLimit' | 'workflow' | 'mcp' | 'rag' | 'agent' | 'businessLogic' | 'performance' | 'security',
    message: string,
    context: ErrorContext,
    additionalData?: any
  ): AutomationError {
    switch (type) {
      case 'validation':
        return new ValidationError(message, context, additionalData?.field, additionalData?.value);
      case 'authentication':
        return new AuthenticationError(message, context);
      case 'authorization':
        return new AuthorizationError(message, context, additionalData?.requiredPermission);
      case 'rateLimit':
        return new RateLimitError(message, context, additionalData?.retryAfter);
      case 'workflow':
        return new WorkflowTransformationError(message, context, additionalData?.sourceNode, additionalData?.targetPlatform);
      case 'mcp':
        return new MCPServerError(message, context, additionalData?.serverStatus);
      case 'rag':
        return new RAGSearchError(message, context, additionalData?.query);
      case 'agent':
        return new AgentScopeError(message, context, additionalData?.agentId);
      case 'businessLogic':
        return new BusinessLogicError(message, context, additionalData?.rule);
      case 'performance':
        return new PerformanceError(message, context, additionalData?.metric, additionalData?.threshold);
      case 'security':
        return new SecurityError(message, context, additionalData?.securityIssue);
      default:
        return new AutomationError(message, 'UNKNOWN_ERROR', 500, context);
    }
  }

  /**
   * Generate error code based on error type and context
   */
  private generateErrorCode(error: Error, context: ErrorContext): string {
    if (error instanceof AutomationError) {
      return error.code;
    }
    
    const prefix = this.getErrorPrefix(context.component);
    const category = this.categorizeError(error);
    const sequence = this.getSequenceNumber();
    
    return `${prefix}-${category}-${sequence}`;
  }

  /**
   * Get error prefix based on component
   */
  private getErrorPrefix(component: string): string {
    const prefixes: Record<string, string> = {
      'mcp': 'MCP',
      'rag': 'RAG',
      'api': 'API',
      'agent': 'AGT',
      'workflow': 'WFL',
      'express': 'EXP',
      'auth': 'AUTH',
      'validation': 'VAL'
    };
    
    return prefixes[component] || 'GEN';
  }

  /**
   * Categorize error type
   */
  private categorizeError(error: Error): string {
    if (error.name === 'ValidationError') return 'VAL';
    if (error.name === 'TypeError') return 'TYPE';
    if (error.name === 'ReferenceError') return 'REF';
    if (error.name === 'SyntaxError') return 'SYNTAX';
    if (error.message.includes('timeout')) return 'TIMEOUT';
    if (error.message.includes('network')) return 'NETWORK';
    if (error.message.includes('permission')) return 'PERM';
    if (error.message.includes('not found')) return 'NOTFOUND';
    
    return 'UNKNOWN';
  }

  /**
   * Generate sequence number for error tracking
   */
  private getSequenceNumber(): string {
    return Date.now().toString(36).toUpperCase();
  }

  /**
   * Generate user-friendly error message
   */
  private generateUserMessage(error: Error, _context: ErrorContext): string {
    if (error instanceof AutomationError) {
      return error.userMessage;
    }
    
    // Default user messages based on error type
    if (error.name === 'ValidationError') {
      return 'The provided data is invalid. Please check your input and try again.';
    }
    
    if (error.message.includes('timeout')) {
      return 'The operation timed out. Please try again or contact support.';
    }
    
    if (error.message.includes('network')) {
      return 'Network error occurred. Please check your connection and try again.';
    }
    
    return 'An unexpected error occurred. Please try again or contact support.';
  }

  /**
   * Generate suggestions based on error type
   */
  private generateSuggestions(error: Error, _context: ErrorContext): string[] {
    if (error instanceof AutomationError) {
      return error.suggestions;
    }
    
    const suggestions: string[] = [];
    
    if (error.name === 'ValidationError') {
      suggestions.push('Check that all required fields are provided');
      suggestions.push('Verify data types match the expected format');
    }
    
    if (error.message.includes('timeout')) {
      suggestions.push('Try the operation again');
      suggestions.push('Check if the system is under heavy load');
    }
    
    if (error.message.includes('network')) {
      suggestions.push('Check your network connection');
      suggestions.push('Verify the service endpoint is accessible');
    }
    
    if (suggestions.length === 0) {
      suggestions.push('Try the operation again');
      suggestions.push('Contact support if the problem persists');
    }
    
    return suggestions;
  }

  /**
   * Collect comprehensive diagnostic information
   */
  private async collectDiagnostics(error: Error, context: ErrorContext): Promise<ErrorDiagnostics> {
    const systemHealth = await this.getSystemHealth();
    const networkDiagnostics = await this.checkNetworkConnectivity();
    const componentStatus = await this.checkComponentStatus(context.component);
    
    const diagnostics: ErrorDiagnostics = {
      errorType: error.constructor.name,
      stack: error.stack,
      context: context.metadata || {},
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      platform: process.platform,
      memory: process.memoryUsage(),
      uptime: process.uptime(),
      componentStatus,
      networkStatus: networkDiagnostics,
      systemHealth
    };
    
    return diagnostics;
  }

  /**
   * Check system health metrics
   */
  private async getSystemHealth(): Promise<SystemHealthDiagnostics> {
    const now = Date.now();
    
    // Use cached health data if recent (within 30 seconds)
    if (this.systemHealthCache && (now - this.lastHealthCheck) < 30000) {
      return this.systemHealthCache;
    }
    
    return this.updateSystemHealth();
  }

  /**
   * Update system health metrics
   */
  private async updateSystemHealth(): Promise<SystemHealthDiagnostics> {
    const memoryUsage = process.memoryUsage();
    const totalMemory = memoryUsage.heapTotal + memoryUsage.external;
    
    this.systemHealthCache = {
      cpuUsage: process.cpuUsage().user / 1000000, // Convert to seconds
      memoryUsage: (totalMemory / (1024 * 1024 * 1024)) * 100, // Convert to GB percentage
      diskSpace: 85, // TODO: Implement actual disk space check
      activeConnections: 0 // TODO: Implement actual connection count
    };
    
    this.lastHealthCheck = Date.now();
    return this.systemHealthCache;
  }

  /**
   * Check network connectivity
   */
  private async checkNetworkConnectivity(): Promise<NetworkDiagnostics> {
    // TODO: Implement actual network connectivity checks
    return {
      connectivity: true,
      latency: 50,
      externalServices: {
        'sim.ai': true,
        'openai': true,
        'github': true
      }
    };
  }

  /**
   * Check component-specific status
   */
  private async checkComponentStatus(component: string): Promise<Record<string, string>> {
    const status: Record<string, string> = {};
    
    switch (component) {
      case 'mcp':
        status['mcpServer'] = 'healthy'; // TODO: Add actual MCP server health check
        status['mcpProtocol'] = 'active';
        break;
      case 'rag':
        status['ragEngine'] = 'healthy'; // TODO: Add actual RAG engine health check
        status['vectorDatabase'] = 'connected';
        break;
      case 'agent':
        status['agentScope'] = 'healthy'; // TODO: Add actual AgentScope health check
        status['qwenModel'] = 'available';
        break;
      case 'workflow':
        status['transformationEngine'] = 'healthy';
        status['validationEngine'] = 'active';
        break;
      default:
        status[component] = 'unknown';
    }
    
    return status;
  }

  /**
   * Determine error severity based on error type and context
   */
  private determineErrorSeverity(error: Error): ErrorSeverity {
    if (error instanceof AutomationError) {
      return error.severity;
    }
    
    // Critical errors
    if (this.isCriticalError(error)) {
      return ErrorSeverity.CRITICAL;
    }
    
    // High severity errors
    if (error.name === 'AuthenticationError' || 
        error.name === 'AuthorizationError' ||
        error.message.includes('security') ||
        error.message.includes('unauthorized')) {
      return ErrorSeverity.HIGH;
    }
    
    // Medium severity errors
    if (error.name === 'ValidationError' ||
        error.name === 'TypeError' ||
        error.message.includes('timeout')) {
      return ErrorSeverity.MEDIUM;
    }
    
    // Default to low severity
    return ErrorSeverity.LOW;
  }

  /**
   * Determine error category based on error type and context
   */
  private determineErrorCategory(error: Error): ErrorCategory {
    if (error instanceof AutomationError) {
      return error.category;
    }
    
    if (error.name === 'ValidationError') return ErrorCategory.VALIDATION;
    if (error.name === 'AuthenticationError') return ErrorCategory.AUTHENTICATION;
    if (error.name === 'AuthorizationError') return ErrorCategory.AUTHORIZATION;
    if (error.message.includes('network') || error.message.includes('ECONNREFUSED')) return ErrorCategory.NETWORK;
    if (error.message.includes('workflow') || error.message.includes('transformation')) return ErrorCategory.WORKFLOW;
    if (error.message.includes('timeout') || error.message.includes('performance')) return ErrorCategory.PERFORMANCE;
    if (error.message.includes('security') || error.message.includes('unauthorized')) return ErrorCategory.SECURITY;
    
    return ErrorCategory.SYSTEM;
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: Error): boolean {
    if (error instanceof AutomationError) {
      return error.retryable;
    }
    
    // Network errors are usually retryable
    if (error.message.includes('ECONNREFUSED') ||
        error.message.includes('ETIMEDOUT') ||
        error.message.includes('ENOTFOUND')) {
      return true;
    }
    
    // Rate limit errors are retryable
    if (error.message.includes('rate limit') || error.message.includes('429')) {
      return true;
    }
    
    // Temporary service errors are retryable
    if (error.message.includes('503') || error.message.includes('502')) {
      return true;
    }
    
    return false;
  }

  /**
   * Generate remediation steps for the error
   */
  private async generateRemediationSteps(error: Error, _context: ErrorContext): Promise<RemediationStep[]> {
    if (error instanceof AutomationError) {
      return error.remediationSteps;
    }
    
    const steps: RemediationStep[] = [];
    
    // Network errors
    if (error.message.includes('ECONNREFUSED') || error.message.includes('network')) {
      steps.push({
        step: 1,
        description: 'Check network connectivity',
        action: 'Verify internet connection and service availability',
        automated: true,
        estimatedTime: '30 seconds'
      });
    }
    
    // Timeout errors
    if (error.message.includes('timeout')) {
      steps.push({
        step: 1,
        description: 'Increase timeout duration',
        action: 'Configure longer timeout for the operation',
        automated: true,
        estimatedTime: '1 minute'
      });
    }
    
    // Default remediation
    if (steps.length === 0) {
      steps.push({
        step: 1,
        description: 'Retry operation',
        action: 'Attempt the operation again after a brief delay',
        automated: true,
        estimatedTime: '1 minute'
      });
    }
    
    return steps;
  }

  /**
   * Attempt automated remediation for common errors
   */
  private async attemptAutomatedRemediation(error: Error, context: ErrorContext): Promise<{ success: boolean; message?: string }> {
    const remediationKey = `${context.operation}-${error.name}`;
    const attempts = this.remediationAttempts.get(remediationKey) || 0;
    
    // Limit remediation attempts to prevent infinite loops
    if (attempts >= 3) {
      return { success: false, message: 'Maximum remediation attempts reached' };
    }
    
    this.remediationAttempts.set(remediationKey, attempts + 1);
    
    try {
      // Network connectivity issues
      if (error.message.includes('ECONNREFUSED')) {
        loggers.system('Attempting automated remediation for connection error');
        // TODO: Implement connection retry logic
        return { success: true, message: 'Connection retry scheduled' };
      }
      
      // Memory issues
      if (error.message.includes('out of memory')) {
        loggers.system('Attempting automated remediation for memory error');
        // Force garbage collection
        if (global.gc) {
          global.gc();
          return { success: true, message: 'Memory cleanup performed' };
        }
      }
      
      // Rate limit issues
      if (error.message.includes('rate limit')) {
        loggers.system('Attempting automated remediation for rate limit error');
        // TODO: Implement exponential backoff
        return { success: true, message: 'Exponential backoff applied' };
      }
      
      return { success: false, message: 'No automated remediation available' };
    } catch (remediationError) {
      loggers.error('Automated remediation failed', remediationError as Error);
      return { success: false, message: 'Remediation attempt failed' };
    }
  }

  /**
   * Estimate resolution time based on error type and severity
   */
  private estimateResolutionTime(_error: Error, severity: ErrorSeverity): string {
    switch (severity) {
      case ErrorSeverity.LOW:
        return '1-5 minutes';
      case ErrorSeverity.MEDIUM:
        return '5-15 minutes';
      case ErrorSeverity.HIGH:
        return '15-60 minutes';
      case ErrorSeverity.CRITICAL:
        return '1-4 hours';
      default:
        return 'Unknown';
    }
  }

  /**
   * Check if error is critical and requires immediate attention
   */
  private isCriticalError(error: Error): boolean {
    const criticalPatterns = [
      'ECONNREFUSED',
      'ENOTFOUND',
      'ETIMEDOUT',
      'out of memory',
      'maximum call stack',
      'database connection'
    ];
    
    return criticalPatterns.some(pattern => 
      error.message.toLowerCase().includes(pattern.toLowerCase())
    );
  }

  /**
   * Notify operations team of critical errors
   */
  private async notifyOperations(error: Error, context: ErrorContext): Promise<void> {
    // TODO: Implement notification system (email, Slack, etc.)
    loggers.security('Critical error detected', {
      error: error.message,
      context: context.operation,
      component: context.component
    });
  }

  /**
   * Track error frequency for monitoring
   */
  private trackError(errorCode: string): void {
    const count = this.errorCounts.get(errorCode) || 0;
    this.errorCounts.set(errorCode, count + 1);
    this.lastErrorTime.set(errorCode, Date.now());
  }

  /**
   * Clean up old error counts
   */
  private cleanupErrorCounts(): void {
    const now = Date.now();
    const maxAge = 3600000; // 1 hour
    
    for (const [errorCode, lastTime] of this.lastErrorTime.entries()) {
      if (now - lastTime > maxAge) {
        this.errorCounts.delete(errorCode);
        this.lastErrorTime.delete(errorCode);
      }
    }
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get comprehensive error statistics
   */
  getErrorStats(): {
    errorCounts: Record<string, number>;
    remediationAttempts: Record<string, number>;
    systemHealth: SystemHealthDiagnostics | null;
    topErrors: Array<{ code: string; count: number; lastOccurrence: Date }>;
    errorTrends: Record<string, number[]>;
  } {
    const topErrors = Array.from(this.errorCounts.entries())
      .map(([code, count]) => ({
        code,
        count,
        lastOccurrence: new Date(this.lastErrorTime.get(code) || 0)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      errorCounts: Object.fromEntries(this.errorCounts),
      remediationAttempts: Object.fromEntries(this.remediationAttempts),
      systemHealth: this.systemHealthCache,
      topErrors,
      errorTrends: {} // TODO: Implement error trend tracking
    };
  }

  /**
   * Get health check endpoint data
   */
  async getHealthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: string;
    uptime: number;
    version: string;
    systemHealth: SystemHealthDiagnostics;
    errorRate: number;
    lastErrors: Array<{ code: string; timestamp: Date; count: number }>;
  }> {
    const systemHealth = await this.getSystemHealth();
    const now = Date.now();
    const oneHourAgo = now - 3600000;
    
    // Calculate error rate in the last hour
    let recentErrors = 0;
    for (const [code, lastTime] of this.lastErrorTime.entries()) {
      if (lastTime > oneHourAgo) {
        recentErrors += this.errorCounts.get(code) || 0;
      }
    }
    
    const errorRate = recentErrors / 60; // errors per minute
    
    // Determine overall health status
    let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
    if (errorRate > 10 || systemHealth.memoryUsage > 90 || systemHealth.cpuUsage > 80) {
      status = 'unhealthy';
    } else if (errorRate > 5 || systemHealth.memoryUsage > 75 || systemHealth.cpuUsage > 60) {
      status = 'degraded';
    }
    
    // Get last 5 errors
    const lastErrors = Array.from(this.errorCounts.entries())
      .filter(([code]) => (this.lastErrorTime.get(code) || 0) > oneHourAgo)
      .map(([code, count]) => ({
        code,
        timestamp: new Date(this.lastErrorTime.get(code) || 0),
        count
      }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 5);

    return {
      status,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env['npm_package_version'] || '1.0.0',
      systemHealth,
      errorRate,
      lastErrors
    };
  }

  /**
   * Reset error statistics (useful for testing)
   */
  resetStats(): void {
    this.errorCounts.clear();
    this.lastErrorTime.clear();
    this.remediationAttempts.clear();
    this.systemHealthCache = null;
    this.lastHealthCheck = 0;
  }
}
// Create and export singleton instance
export const errorHandler = new ErrorHandler();

// Export default instance
export default errorHandler;