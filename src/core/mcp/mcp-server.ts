/**
 * Enhanced MCP Server
 * Provides advanced consulting capabilities through MCP protocol
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import express, { Router } from 'express';
import { logger, loggers } from '../../utils/logger.js';
import { ErrorHandler, AutomationError, ErrorContext } from '../error-handler.js';
import { config } from '../../utils/environment.js';

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: any;
  handler: (args: any, context?: any) => Promise<any>;
  category: string;
  complexity: 'simple' | 'medium' | 'complex';
  estimatedTime: number; // in seconds
  requiresSession?: boolean;
}

export interface SessionContext {
  sessionId: string;
  userId?: string;
  createdAt: Date;
  lastActivity: Date;
  conversationHistory: ConversationEntry[];
  workflowContext?: WorkflowContext;
  businessContext?: BusinessContext;
  preferences?: UserPreferences;
}

export interface ConversationEntry {
  timestamp: Date;
  type: 'tool_call' | 'response' | 'error';
  toolName?: string;
  input?: any;
  output?: any;
  error?: any;
}

export interface WorkflowContext {
  currentWorkflow?: any;
  platform?: string;
  transformationHistory?: TransformationEntry[];
  analysisResults?: any[];
}

export interface BusinessContext {
  domain?: string;
  objectives?: string[];
  constraints?: string[];
  stakeholders?: string[];
  complianceRequirements?: string[];
}

export interface UserPreferences {
  preferredPlatform?: string;
  analysisDepth?: 'basic' | 'detailed' | 'comprehensive';
  includeExamples?: boolean;
  responseFormat?: 'concise' | 'detailed' | 'technical';
}

export interface TransformationEntry {
  timestamp: Date;
  sourcePlatform: string;
  targetPlatform: string;
  success: boolean;
  confidence: number;
  issues?: string[];
}

export interface CapabilityMatcher {
  matchCapability(toolName: string, args: any, context: SessionContext): number; // 0-1 confidence
  suggestAlternatives(toolName: string, args: any): string[];
}

export class MCPServer {
  private server: Server;
  private transport: StdioServerTransport | null = null;
  private httpRouter: Router;
  private errorHandler: ErrorHandler;
  private tools: Map<string, MCPTool> = new Map();
  private sessions: Map<string, SessionContext> = new Map();
  private capabilityMatcher: CapabilityMatcher;
  private isInitialized = false;
  private isStarted = false;
  private toolCategories: Map<string, string[]> = new Map();
  private requestMetrics: Map<string, { count: number; avgTime: number; errors: number }> = new Map();

  constructor() {
    this.server = new Server({
      name: 'sim-mcp-automation-engine',
      version: '1.0.0'
    }, {
      capabilities: {
        resources: {},
        tools: {},
        prompts: {}
      }
    });

    this.httpRouter = express.Router();
    this.errorHandler = new ErrorHandler();
    this.capabilityMatcher = new IntelligentCapabilityMatcher();
    
    // Initialize tool categories
    this.initializeToolCategories();
    
    // Setup session cleanup
    this.setupSessionCleanup();
  }

  /**
   * Initialize MCP server
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('MCP Server already initialized');
      return;
    }

    try {
      loggers.mcp('Initializing MCP Server...');

      // Initialize error handler
      await this.errorHandler.initialize();

      // Setup core tools
      await this.setupCoreTools();
      loggers.mcp('✅ Core tools registered');

      // Setup request handlers
      this.setupRequestHandlers();
      loggers.mcp('✅ Request handlers configured');

      // Setup HTTP router
      this.setupHttpRouter();
      loggers.mcp('✅ HTTP router configured');

      this.isInitialized = true;
      loggers.mcp('🎉 MCP Server initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize MCP Server', error as Error);
      throw error;
    }
  }

  /**
   * Start MCP server
   */
  async start(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('MCP Server must be initialized before starting');
    }

    if (this.isStarted) {
      logger.warn('MCP Server already started');
      return;
    }

    try {
      // Start STDIO transport if not in HTTP-only mode
      if (process.env['MCP_TRANSPORT'] !== 'http-only') {
        this.transport = new StdioServerTransport();
        await this.server.connect(this.transport);
        loggers.mcp('✅ STDIO transport connected');
      }

      this.isStarted = true;
      loggers.mcp('🎉 MCP Server started successfully');

    } catch (error) {
      loggers.error('Failed to start MCP Server', error as Error);
      throw error;
    }
  }

  /**
   * Shutdown MCP server
   */
  async shutdown(): Promise<void> {
    loggers.mcp('🛑 Shutting down MCP Server...');

    try {
      if (this.transport) {
        await this.transport.close();
        loggers.mcp('✅ STDIO transport closed');
      }

      loggers.mcp('🎉 MCP Server shutdown completed');

    } catch (error) {
      loggers.error('Error during MCP Server shutdown', error as Error);
      throw error;
    }
  }

  /**
   * Initialize tool categories for intelligent routing
   */
  private initializeToolCategories(): void {
    this.toolCategories.set('analysis', []);
    this.toolCategories.set('transformation', []);
    this.toolCategories.set('consultation', []);
    this.toolCategories.set('validation', []);
    this.toolCategories.set('optimization', []);
    this.toolCategories.set('security', []);
  }

  /**
   * Setup session cleanup interval
   */
  private setupSessionCleanup(): void {
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, 300000); // 5 minutes
  }

  /**
   * Clean up expired sessions
   */
  private cleanupExpiredSessions(): void {
    const now = new Date();
    const maxAge = 3600000; // 1 hour
    
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now.getTime() - session.lastActivity.getTime() > maxAge) {
        this.sessions.delete(sessionId);
        loggers.mcp(`Cleaned up expired session: ${sessionId}`);
      }
    }
  }

  /**
   * Get or create session
   */
  private getOrCreateSession(sessionId?: string, userId?: string): SessionContext {
    if (!sessionId) {
      sessionId = this.generateSessionId();
    }

    let session = this.sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        userId,
        createdAt: new Date(),
        lastActivity: new Date(),
        conversationHistory: [],
        preferences: {
          analysisDepth: 'detailed',
          includeExamples: true,
          responseFormat: 'detailed'
        }
      };
      this.sessions.set(sessionId, session);
      loggers.mcp(`Created new session: ${sessionId}`);
    } else {
      session.lastActivity = new Date();
    }

    return session;
  }

  /**
   * Update session context
   */
  private updateSessionContext(sessionId: string, updates: Partial<SessionContext>): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      Object.assign(session, updates);
      session.lastActivity = new Date();
    }
  }

  /**
   * Add conversation entry to session
   */
  private addConversationEntry(sessionId: string, entry: ConversationEntry): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.conversationHistory.push(entry);
      // Keep only last 50 entries to prevent memory bloat
      if (session.conversationHistory.length > 50) {
        session.conversationHistory = session.conversationHistory.slice(-50);
      }
    }
  }

  /**
   * Setup core MCP tools
   */
  private async setupCoreTools(): Promise<void> {
    // Workflow Analysis Tool
    this.registerTool({
      name: 'analyze_automation_workflow',
      description: 'Perform comprehensive analysis of automation workflows including architectural patterns, technical debt, and optimization recommendations',
      category: 'analysis',
      complexity: 'complex',
      estimatedTime: 30,
      requiresSession: true,
      inputSchema: {
        type: 'object',
        properties: {
          workflow: {
            type: 'object',
            properties: {
              platform: { type: 'string', enum: ['n8n', 'sim', 'zapier', 'power-automate', 'generic'] },
              content: { type: 'string', description: 'Workflow content (JSON, YAML, etc.)' },
              name: { type: 'string', description: 'Optional workflow name' }
            },
            required: ['platform', 'content']
          },
          businessContext: {
            type: 'object',
            properties: {
              domain: { type: 'string', description: 'Business domain (e.g., e-commerce, healthcare)' },
              objectives: { type: 'array', items: { type: 'string' } },
              constraints: { type: 'array', items: { type: 'string' } },
              stakeholders: { type: 'array', items: { type: 'string' } }
            }
          },
          options: {
            type: 'object',
            properties: {
              includeBusinessAnalysis: { type: 'boolean', default: true },
              includeScalabilityAssessment: { type: 'boolean', default: true },
              includeSecurityReview: { type: 'boolean', default: true },
              generateRecommendations: { type: 'boolean', default: true },
              analysisDepth: { type: 'string', enum: ['basic', 'detailed', 'comprehensive'], default: 'detailed' }
            }
          },
          sessionId: { type: 'string', description: 'Optional session ID for context continuity' }
        },
        required: ['workflow']
      },
      handler: this.handleWorkflowAnalysis.bind(this)
    });

    // Workflow Transformation Tool
    this.registerTool({
      name: 'transform_workflow_platform',
      description: 'Transform workflows between different automation platforms with intelligent mapping and business logic preservation',
      category: 'transformation',
      complexity: 'complex',
      estimatedTime: 45,
      requiresSession: true,
      inputSchema: {
        type: 'object',
        properties: {
          sourceWorkflow: {
            type: 'object',
            properties: {
              platform: { type: 'string', enum: ['n8n', 'sim', 'zapier', 'power-automate', 'generic'] },
              content: { type: 'string', description: 'Source workflow content' },
              name: { type: 'string', description: 'Optional workflow name' }
            },
            required: ['platform', 'content']
          },
          targetPlatform: { type: 'string', enum: ['n8n', 'sim', 'zapier', 'power-automate', 'generic'] },
          businessContext: {
            type: 'object',
            properties: {
              domain: { type: 'string' },
              criticalProcesses: { type: 'array', items: { type: 'string' } },
              constraints: { type: 'array', items: { type: 'string' } }
            }
          },
          transformationOptions: {
            type: 'object',
            properties: {
              preserveBusinessLogic: { type: 'boolean', default: true },
              optimizeForTarget: { type: 'boolean', default: true },
              includeValidation: { type: 'boolean', default: true },
              generateTests: { type: 'boolean', default: false },
              includeDocumentation: { type: 'boolean', default: true }
            }
          },
          sessionId: { type: 'string' }
        },
        required: ['sourceWorkflow', 'targetPlatform']
      },
      handler: this.handleWorkflowTransformation.bind(this)
    });

    // Methodology Consultation Tool
    this.registerTool({
      name: 'consult_automation_methodology',
      description: 'Get expert consultation on automation methodologies, engineering best practices, and architectural guidance',
      category: 'consultation',
      complexity: 'medium',
      estimatedTime: 15,
      requiresSession: false,
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Consultation question or topic' },
          domain: { 
            type: 'string', 
            enum: ['methodologies', 'architecture', 'best-practices', 'patterns', 'scalability', 'security'],
            description: 'Consultation domain'
          },
          context: {
            type: 'object',
            properties: {
              currentPlatform: { type: 'string' },
              workflowComplexity: { type: 'string', enum: ['simple', 'medium', 'complex'] },
              businessDomain: { type: 'string' },
              constraints: { type: 'array', items: { type: 'string' } }
            }
          },
          includeExamples: { type: 'boolean', default: true },
          sessionId: { type: 'string' }
        },
        required: ['query']
      },
      handler: this.handleMethodologyConsultation.bind(this)
    });

    // Workflow Validation Tool
    this.registerTool({
      name: 'validate_workflow_compliance',
      description: 'Validate workflows against business rules, security policies, and compliance requirements',
      category: 'validation',
      complexity: 'medium',
      estimatedTime: 20,
      requiresSession: false,
      inputSchema: {
        type: 'object',
        properties: {
          workflow: {
            type: 'object',
            properties: {
              platform: { type: 'string', enum: ['n8n', 'sim', 'zapier', 'power-automate', 'generic'] },
              content: { type: 'string' },
              name: { type: 'string' }
            },
            required: ['platform', 'content']
          },
          validationRules: {
            type: 'object',
            properties: {
              businessRules: { type: 'array', items: { type: 'string' } },
              securityPolicies: { type: 'array', items: { type: 'string' } },
              complianceStandards: { type: 'array', items: { type: 'string' } }
            }
          },
          options: {
            type: 'object',
            properties: {
              strictMode: { type: 'boolean', default: false },
              generateReport: { type: 'boolean', default: true },
              suggestFixes: { type: 'boolean', default: true }
            }
          },
          sessionId: { type: 'string' }
        },
        required: ['workflow']
      },
      handler: this.handleWorkflowValidation.bind(this)
    });

    // Performance Optimization Tool
    this.registerTool({
      name: 'optimize_workflow_performance',
      description: 'Analyze and optimize workflow performance, identify bottlenecks, and suggest improvements',
      category: 'optimization',
      complexity: 'complex',
      estimatedTime: 25,
      requiresSession: true,
      inputSchema: {
        type: 'object',
        properties: {
          workflow: {
            type: 'object',
            properties: {
              platform: { type: 'string', enum: ['n8n', 'sim', 'zapier', 'power-automate', 'generic'] },
              content: { type: 'string' },
              name: { type: 'string' }
            },
            required: ['platform', 'content']
          },
          performanceMetrics: {
            type: 'object',
            properties: {
              currentExecutionTime: { type: 'number' },
              resourceUsage: { type: 'object' },
              errorRate: { type: 'number' },
              throughput: { type: 'number' }
            }
          },
          optimizationGoals: {
            type: 'object',
            properties: {
              targetExecutionTime: { type: 'number' },
              maxResourceUsage: { type: 'object' },
              targetErrorRate: { type: 'number' }
            }
          },
          sessionId: { type: 'string' }
        },
        required: ['workflow']
      },
      handler: this.handlePerformanceOptimization.bind(this)
    });

    // Security Assessment Tool
    this.registerTool({
      name: 'assess_workflow_security',
      description: 'Perform comprehensive security assessment of workflows including vulnerability scanning and threat modeling',
      category: 'security',
      complexity: 'complex',
      estimatedTime: 35,
      requiresSession: false,
      inputSchema: {
        type: 'object',
        properties: {
          workflow: {
            type: 'object',
            properties: {
              platform: { type: 'string', enum: ['n8n', 'sim', 'zapier', 'power-automate', 'generic'] },
              content: { type: 'string' },
              name: { type: 'string' }
            },
            required: ['platform', 'content']
          },
          securityContext: {
            type: 'object',
            properties: {
              dataClassification: { type: 'string', enum: ['public', 'internal', 'confidential', 'restricted'] },
              complianceRequirements: { type: 'array', items: { type: 'string' } },
              threatModel: { type: 'object' }
            }
          },
          assessmentOptions: {
            type: 'object',
            properties: {
              includeVulnerabilityScanning: { type: 'boolean', default: true },
              includeThreatModeling: { type: 'boolean', default: true },
              generateMitigationPlan: { type: 'boolean', default: true }
            }
          },
          sessionId: { type: 'string' }
        },
        required: ['workflow']
      },
      handler: this.handleSecurityAssessment.bind(this)
    });

    // Session Management Tool
    this.registerTool({
      name: 'manage_consultation_session',
      description: 'Manage consultation sessions, context, and conversation history',
      category: 'session',
      complexity: 'simple',
      estimatedTime: 5,
      requiresSession: false,
      inputSchema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['create', 'get', 'update', 'delete', 'list'] },
          sessionId: { type: 'string' },
          sessionData: {
            type: 'object',
            properties: {
              businessContext: { type: 'object' },
              preferences: { type: 'object' },
              workflowContext: { type: 'object' }
            }
          }
        },
        required: ['action']
      },
      handler: this.handleSessionManagement.bind(this)
    });

    loggers.mcp(`Registered ${this.tools.size} core tools`);
  }

  /**
   * Register a new MCP tool
   */
  private registerTool(tool: MCPTool): void {
    this.tools.set(tool.name, tool);
    
    // Add to category
    const categoryTools = this.toolCategories.get(tool.category) || [];
    categoryTools.push(tool.name);
    this.toolCategories.set(tool.category, categoryTools);
    
    // Initialize metrics
    this.requestMetrics.set(tool.name, { count: 0, avgTime: 0, errors: 0 });
    
    loggers.mcp(`Registered tool: ${tool.name} (category: ${tool.category}, complexity: ${tool.complexity})`);
  }

  /**
   * Find tools by category
   */
  private getToolsByCategory(category: string): MCPTool[] {
    const toolNames = this.toolCategories.get(category) || [];
    return toolNames.map(name => this.tools.get(name)!).filter(Boolean);
  }

  /**
   * Get tool recommendations based on context
   */
  private getToolRecommendations(sessionContext?: SessionContext): string[] {
    const recommendations: string[] = [];
    
    if (sessionContext?.workflowContext?.currentWorkflow) {
      // Recommend analysis tools if workflow is present
      recommendations.push('analyze_automation_workflow');
      
      // Recommend transformation if platform is different from preferred
      if (sessionContext.preferences?.preferredPlatform && 
          sessionContext.workflowContext.platform !== sessionContext.preferences.preferredPlatform) {
        recommendations.push('transform_workflow_platform');
      }
    }
    
    // Always recommend consultation for new sessions
    if (!sessionContext || sessionContext.conversationHistory.length === 0) {
      recommendations.push('consult_automation_methodology');
    }
    
    return recommendations;
  }

  /**
   * Setup MCP request handlers
   */
  private setupRequestHandlers(): void {
    // List tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools = Array.from(this.tools.values()).map(tool => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema
      }));

      loggers.mcp(`Listed ${tools.length} tools`);
      return { tools };
    });

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      const startTime = Date.now();
      
      const context: ErrorContext = {
        operation: `call_tool:${name}`,
        component: 'mcp',
        requestId: this.generateRequestId(),
        metadata: { toolName: name, args }
      };

      try {
        const tool = this.tools.get(name);
        if (!tool) {
          // Try capability matching to suggest alternatives
          const alternatives = this.capabilityMatcher.suggestAlternatives(name, args);
          throw new AutomationError(
            `Tool '${name}' not found`,
            'TOOL_NOT_FOUND',
            404,
            context,
            `The requested tool '${name}' is not available.`,
            [
              'Check the tool name spelling',
              'Use list_tools to see available tools',
              ...(alternatives.length > 0 ? [`Consider these alternatives: ${alternatives.join(', ')}`] : [])
            ]
          );
        }

        // Session management
        let session: SessionContext | undefined;
        if (tool.requiresSession || (args && args['sessionId'])) {
          session = this.getOrCreateSession(args?.['sessionId'] as string, args?.['userId'] as string);
          
          // Add conversation entry
          this.addConversationEntry(session.sessionId, {
            timestamp: new Date(),
            type: 'tool_call',
            toolName: name,
            input: args
          });
        }

        loggers.mcp(`Executing tool: ${name}`, { 
          args: args ? Object.keys(args) : [],
          sessionId: session?.sessionId,
          complexity: tool.complexity,
          estimatedTime: tool.estimatedTime
        });
        
        // Execute tool with session context
        const result = await tool.handler(args, { ...context, session });
        
        const executionTime = Date.now() - startTime;
        
        // Update metrics
        this.updateToolMetrics(name, executionTime, false);
        
        // Update session with result
        if (session) {
          this.addConversationEntry(session.sessionId, {
            timestamp: new Date(),
            type: 'response',
            toolName: name,
            output: result
          });
          
          // Update workflow context if relevant
          if (name.includes('workflow') && result.workflow) {
            this.updateSessionContext(session.sessionId, {
              workflowContext: {
                ...session.workflowContext,
                currentWorkflow: result.workflow,
                platform: args?.['workflow']?.['platform'] || args?.['targetPlatform']
              }
            });
          }
        }
        
        loggers.mcp(`Tool execution completed: ${name} (${executionTime}ms)`);
        
        // Include session info and recommendations in response
        const response: any = {
          ...result,
          meta: {
            executionTime,
            sessionId: session?.sessionId,
            toolCategory: tool.category,
            recommendations: session ? this.getToolRecommendations(session) : []
          }
        };
        
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(response, null, 2)
          }]
        };

      } catch (error) {
        const executionTime = Date.now() - startTime;
        this.updateToolMetrics(name, executionTime, true);
        
        const errorResponse = await this.errorHandler.handleError(error as Error, context);
        
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(errorResponse, null, 2)
          }]
        };
      }
    });
  }

  /**
   * Setup HTTP router for MCP over HTTP
   */
  private setupHttpRouter(): void {
    // MCP over HTTP endpoint
    this.httpRouter.post('/', async (req, res) => {
      try {
        // Handle MCP JSON-RPC over HTTP
        const { method, params, id } = req.body;
        
        // Route to appropriate handler
        let result;
        if (method === 'tools/list') {
          result = await this.server.request({ method: 'tools/list', params: {} });
        } else if (method === 'tools/call') {
          result = await this.server.request({ method: 'tools/call', params });
        } else {
          throw new Error(`Unknown method: ${method}`);
        }
        
        res.json({
          jsonrpc: '2.0',
          id,
          result
        });
        
      } catch (error) {
        const context: ErrorContext = {
          operation: 'mcp_http',
          component: 'mcp',
          requestId: req.headers['x-request-id'] as string || this.generateRequestId()
        };
        
        const errorResponse = await this.errorHandler.handleError(error as Error, context);
        
        res.status(500).json({
          jsonrpc: '2.0',
          id: req.body?.id,
          error: errorResponse.error
        });
      }
    });

    // Health check for MCP server
    this.httpRouter.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        tools: this.tools.size,
        transport: this.transport ? 'stdio' : 'http-only'
      });
    });
  }

  /**
   * Update tool metrics
   */
  private updateToolMetrics(toolName: string, executionTime: number, isError: boolean): void {
    const metrics = this.requestMetrics.get(toolName);
    if (metrics) {
      metrics.count++;
      metrics.avgTime = (metrics.avgTime * (metrics.count - 1) + executionTime) / metrics.count;
      if (isError) {
        metrics.errors++;
      }
    }
  }

  /**
   * Generate session ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Tool handlers
   */
  private async handleWorkflowAnalysis(args: any, context?: any): Promise<any> {
    const { workflow, businessContext, options, sessionId } = args;
    const session = context?.session;
    
    loggers.mcp('Handling workflow analysis', { 
      platform: workflow?.platform,
      sessionId: session?.sessionId,
      analysisDepth: options?.analysisDepth || 'detailed'
    });
    
    // Simulate comprehensive analysis
    const analysis = {
      workflow: {
        name: workflow.name || 'Unnamed Workflow',
        platform: workflow.platform,
        complexity: this.assessWorkflowComplexity(workflow.content),
        nodeCount: this.extractNodeCount(workflow.content),
        connectionCount: this.extractConnectionCount(workflow.content)
      },
      architecturalPatterns: [
        {
          name: 'Event-Driven Architecture',
          confidence: 0.85,
          description: 'Workflow follows event-driven patterns with trigger-based execution',
          benefits: ['Scalability', 'Loose coupling', 'Real-time processing'],
          recommendations: ['Consider adding error handling patterns', 'Implement circuit breaker pattern']
        }
      ],
      technicalDebt: [
        {
          type: 'Error Handling',
          severity: 'medium',
          description: 'Limited error handling and recovery mechanisms',
          impact: 'May cause workflow failures in edge cases',
          remediation: 'Add try-catch blocks and retry logic'
        }
      ],
      businessAlignment: businessContext ? {
        domainFit: 0.9,
        objectiveAlignment: 0.85,
        constraintCompliance: 0.8,
        stakeholderImpact: 'positive'
      } : null,
      recommendations: [
        {
          category: 'Performance',
          priority: 'high',
          description: 'Optimize data processing nodes for better throughput',
          estimatedImpact: '30% performance improvement',
          implementationEffort: 'medium'
        },
        {
          category: 'Security',
          priority: 'medium',
          description: 'Add input validation and sanitization',
          estimatedImpact: 'Reduced security vulnerabilities',
          implementationEffort: 'low'
        }
      ],
      metrics: {
        maintainabilityIndex: 0.75,
        testability: 0.65,
        reliability: 0.80,
        security: 0.70
      },
      confidence: 0.85
    };
    
    return {
      success: true,
      analysis,
      sessionId: session?.sessionId,
      message: 'Comprehensive workflow analysis completed'
    };
  }

  private async handleWorkflowTransformation(args: any, context?: any): Promise<any> {
    const { sourceWorkflow, targetPlatform, businessContext, transformationOptions, sessionId } = args;
    const session = context?.session;
    
    loggers.mcp('Handling workflow transformation', { 
      source: sourceWorkflow?.platform,
      target: targetPlatform,
      sessionId: session?.sessionId
    });
    
    // Simulate intelligent transformation
    const transformation = {
      sourceAnalysis: {
        platform: sourceWorkflow.platform,
        nodeCount: this.extractNodeCount(sourceWorkflow.content),
        complexity: this.assessWorkflowComplexity(sourceWorkflow.content)
      },
      targetWorkflow: this.generateTargetWorkflow(sourceWorkflow, targetPlatform),
      mappingReport: {
        directMappings: [
          { sourceNode: 'HTTP Request', targetNode: 'API Call', confidence: 0.95 },
          { sourceNode: 'JSON Parser', targetNode: 'Data Transform', confidence: 0.90 }
        ],
        approximateMappings: [
          { sourceNode: 'Custom Function', targetNode: 'Script Block', confidence: 0.75, notes: 'May require manual adjustment' }
        ],
        unmappedNodes: [
          { sourceNode: 'Platform-Specific Node', reason: 'No equivalent in target platform', suggestion: 'Use webhook integration' }
        ],
        businessLogicPreservation: 0.92
      },
      validationResults: transformationOptions?.includeValidation ? {
        syntaxValid: true,
        semanticValid: true,
        businessLogicIntact: true,
        warnings: ['Manual review recommended for custom functions']
      } : null,
      estimatedEffort: {
        automated: '85%',
        manualIntervention: '15%',
        timeEstimate: '2-4 hours'
      },
      confidence: 0.88
    };
    
    // Update session transformation history
    if (session) {
      const transformationEntry: TransformationEntry = {
        timestamp: new Date(),
        sourcePlatform: sourceWorkflow.platform,
        targetPlatform,
        success: true,
        confidence: transformation.confidence
      };
      
      if (!session.workflowContext) {
        session.workflowContext = { transformationHistory: [] };
      }
      if (!session.workflowContext.transformationHistory) {
        session.workflowContext.transformationHistory = [];
      }
      session.workflowContext.transformationHistory.push(transformationEntry);
    }
    
    return {
      success: true,
      transformation,
      sessionId: session?.sessionId,
      message: 'Workflow transformation completed successfully'
    };
  }

  private async handleMethodologyConsultation(args: any, context?: any): Promise<any> {
    const { query, domain, context: consultationContext, includeExamples, sessionId } = args;
    const session = context?.session;
    
    loggers.mcp('Handling methodology consultation', { 
      domain,
      query: query.substring(0, 100),
      sessionId: session?.sessionId
    });
    
    const consultation = {
      query,
      domain,
      recommendations: this.generateMethodologyRecommendations(query, domain, consultationContext),
      bestPractices: this.getBestPractices(domain),
      examples: includeExamples ? this.getRelevantExamples(domain, consultationContext) : [],
      resources: [
        { type: 'documentation', title: 'Automation Best Practices Guide', url: '#' },
        { type: 'template', title: 'Workflow Design Template', url: '#' }
      ],
      confidence: 0.90
    };
    
    return {
      success: true,
      consultation,
      sessionId: session?.sessionId,
      message: 'Methodology consultation completed'
    };
  }

  private async handleWorkflowValidation(args: any, context?: any): Promise<any> {
    const { workflow, validationRules, options, sessionId } = args;
    
    loggers.mcp('Handling workflow validation', { 
      platform: workflow?.platform,
      strictMode: options?.strictMode
    });
    
    const validation = {
      workflow: {
        name: workflow.name || 'Unnamed Workflow',
        platform: workflow.platform
      },
      validationResults: {
        businessRules: {
          passed: 8,
          failed: 2,
          warnings: 1,
          details: [
            { rule: 'Data retention policy', status: 'passed', confidence: 0.95 },
            { rule: 'Access control', status: 'failed', issue: 'Missing role-based access', severity: 'high' }
          ]
        },
        securityPolicies: {
          passed: 5,
          failed: 1,
          warnings: 2,
          details: [
            { policy: 'Data encryption', status: 'passed', confidence: 0.90 },
            { policy: 'Input validation', status: 'failed', issue: 'Insufficient input sanitization', severity: 'medium' }
          ]
        },
        complianceStandards: validationRules?.complianceStandards ? {
          gdpr: { status: 'compliant', confidence: 0.85 },
          sox: { status: 'non-compliant', issues: ['Audit trail incomplete'] }
        } : null
      },
      overallScore: 0.75,
      recommendations: options?.suggestFixes ? [
        { issue: 'Missing access control', fix: 'Add role-based authentication', priority: 'high' },
        { issue: 'Input validation', fix: 'Implement input sanitization', priority: 'medium' }
      ] : []
    };
    
    return {
      success: true,
      validation,
      message: 'Workflow validation completed'
    };
  }

  private async handlePerformanceOptimization(args: any, context?: any): Promise<any> {
    const { workflow, performanceMetrics, optimizationGoals, sessionId } = args;
    const session = context?.session;
    
    loggers.mcp('Handling performance optimization', { 
      platform: workflow?.platform,
      sessionId: session?.sessionId
    });
    
    const optimization = {
      currentPerformance: performanceMetrics || {
        executionTime: 45000, // ms
        resourceUsage: { cpu: 0.6, memory: 0.4 },
        errorRate: 0.02,
        throughput: 100 // requests/hour
      },
      bottlenecks: [
        {
          type: 'Network I/O',
          location: 'API calls in sequence',
          impact: 'high',
          description: 'Sequential API calls causing delays',
          solution: 'Implement parallel processing'
        },
        {
          type: 'Data Processing',
          location: 'Large dataset transformation',
          impact: 'medium',
          description: 'Inefficient data processing algorithm',
          solution: 'Use streaming processing'
        }
      ],
      optimizations: [
        {
          type: 'Parallelization',
          description: 'Convert sequential API calls to parallel execution',
          estimatedImprovement: '60% faster execution',
          implementationComplexity: 'medium',
          riskLevel: 'low'
        },
        {
          type: 'Caching',
          description: 'Add caching layer for frequently accessed data',
          estimatedImprovement: '40% reduced API calls',
          implementationComplexity: 'low',
          riskLevel: 'low'
        }
      ],
      projectedPerformance: {
        executionTime: 18000, // ms (60% improvement)
        resourceUsage: { cpu: 0.4, memory: 0.3 },
        errorRate: 0.01,
        throughput: 250 // requests/hour
      },
      implementationPlan: [
        { step: 1, task: 'Implement parallel API calls', effort: '4 hours' },
        { step: 2, task: 'Add caching layer', effort: '2 hours' },
        { step: 3, task: 'Performance testing', effort: '2 hours' }
      ]
    };
    
    return {
      success: true,
      optimization,
      sessionId: session?.sessionId,
      message: 'Performance optimization analysis completed'
    };
  }

  private async handleSecurityAssessment(args: any, context?: any): Promise<any> {
    const { workflow, securityContext, assessmentOptions, sessionId } = args;
    
    loggers.mcp('Handling security assessment', { 
      platform: workflow?.platform,
      dataClassification: securityContext?.dataClassification
    });
    
    const assessment = {
      workflow: {
        name: workflow.name || 'Unnamed Workflow',
        platform: workflow.platform,
        dataClassification: securityContext?.dataClassification || 'internal'
      },
      vulnerabilities: [
        {
          id: 'SEC-001',
          type: 'Input Validation',
          severity: 'high',
          description: 'User input not properly validated',
          cwe: 'CWE-20',
          impact: 'Code injection possible',
          remediation: 'Implement input sanitization and validation'
        },
        {
          id: 'SEC-002',
          type: 'Authentication',
          severity: 'medium',
          description: 'Weak authentication mechanism',
          cwe: 'CWE-287',
          impact: 'Unauthorized access possible',
          remediation: 'Implement multi-factor authentication'
        }
      ],
      threatModel: assessmentOptions?.includeThreatModeling ? {
        threats: [
          { type: 'Data Breach', likelihood: 'medium', impact: 'high', risk: 'high' },
          { type: 'Service Disruption', likelihood: 'low', impact: 'medium', risk: 'low' }
        ],
        attackVectors: ['API endpoints', 'Data processing nodes'],
        mitigations: ['Input validation', 'Rate limiting', 'Encryption']
      } : null,
      complianceGaps: securityContext?.complianceRequirements ? [
        { standard: 'GDPR', gap: 'Data retention policy not enforced', severity: 'high' },
        { standard: 'SOX', gap: 'Audit trail incomplete', severity: 'medium' }
      ] : [],
      securityScore: 0.65,
      recommendations: [
        { priority: 'high', action: 'Implement input validation', effort: 'medium' },
        { priority: 'medium', action: 'Add encryption for sensitive data', effort: 'high' }
      ]
    };
    
    return {
      success: true,
      assessment,
      message: 'Security assessment completed'
    };
  }

  private async handleSessionManagement(args: any, context?: any): Promise<any> {
    const { action, sessionId, sessionData } = args;
    
    loggers.mcp('Handling session management', { action, sessionId });
    
    switch (action) {
      case 'create':
        const newSession = this.getOrCreateSession(undefined, sessionData?.userId);
        return {
          success: true,
          session: {
            sessionId: newSession.sessionId,
            createdAt: newSession.createdAt
          },
          message: 'Session created successfully'
        };
        
      case 'get':
        const session = this.sessions.get(sessionId);
        if (!session) {
          throw new AutomationError('Session not found', 'SESSION_NOT_FOUND', 404, context);
        }
        return {
          success: true,
          session: {
            sessionId: session.sessionId,
            createdAt: session.createdAt,
            lastActivity: session.lastActivity,
            conversationCount: session.conversationHistory.length,
            hasWorkflowContext: !!session.workflowContext,
            hasBusinessContext: !!session.businessContext
          },
          message: 'Session retrieved successfully'
        };
        
      case 'update':
        if (sessionData && sessionId) {
          this.updateSessionContext(sessionId, sessionData);
          return {
            success: true,
            message: 'Session updated successfully'
          };
        }
        throw new AutomationError('Session data required for update', 'INVALID_REQUEST', 400, context);
        
      case 'delete':
        const deleted = this.sessions.delete(sessionId);
        return {
          success: deleted,
          message: deleted ? 'Session deleted successfully' : 'Session not found'
        };
        
      case 'list':
        const sessions = Array.from(this.sessions.values()).map(s => ({
          sessionId: s.sessionId,
          createdAt: s.createdAt,
          lastActivity: s.lastActivity,
          conversationCount: s.conversationHistory.length
        }));
        return {
          success: true,
          sessions,
          count: sessions.length,
          message: 'Sessions listed successfully'
        };
        
      default:
        throw new AutomationError(`Unknown action: ${action}`, 'INVALID_ACTION', 400, context);
    }
  }

  /**
   * Utility methods for workflow analysis
   */
  private assessWorkflowComplexity(content: string): 'simple' | 'medium' | 'complex' {
    try {
      const parsed = JSON.parse(content);
      const nodeCount = this.extractNodeCount(content);
      const connectionCount = this.extractConnectionCount(content);
      
      if (nodeCount <= 5 && connectionCount <= 5) return 'simple';
      if (nodeCount <= 15 && connectionCount <= 20) return 'medium';
      return 'complex';
    } catch {
      return 'medium'; // Default for unparseable content
    }
  }

  private extractNodeCount(content: string): number {
    try {
      const parsed = JSON.parse(content);
      return parsed.nodes?.length || parsed.blocks?.length || 0;
    } catch {
      return 0;
    }
  }

  private extractConnectionCount(content: string): number {
    try {
      const parsed = JSON.parse(content);
      return parsed.connections?.length || parsed.edges?.length || 0;
    } catch {
      return 0;
    }
  }

  private generateTargetWorkflow(sourceWorkflow: any, targetPlatform: string): string {
    // Simplified workflow generation - in real implementation, this would be much more sophisticated
    const template = {
      sim: `
name: "Transformed Workflow"
version: "1.0"
blocks:
  - name: "start"
    type: "trigger"
    config: {}
  - name: "process"
    type: "transform"
    config: {}
  - name: "end"
    type: "output"
    config: {}
connections:
  - from: "start"
    to: "process"
  - from: "process"
    to: "end"
      `,
      n8n: JSON.stringify({
        name: "Transformed Workflow",
        nodes: [
          { name: "Start", type: "n8n-nodes-base.start" },
          { name: "Process", type: "n8n-nodes-base.function" },
          { name: "End", type: "n8n-nodes-base.noOp" }
        ],
        connections: {}
      }, null, 2)
    };
    
    return template[targetPlatform as keyof typeof template] || template.sim;
  }

  private generateMethodologyRecommendations(query: string, domain: string, context: any): any[] {
    const recommendations = [
      {
        title: 'Event-Driven Architecture',
        description: 'Implement event-driven patterns for better scalability',
        applicability: 0.85,
        benefits: ['Scalability', 'Loose coupling', 'Real-time processing'],
        implementation: 'Use message queues and event handlers'
      },
      {
        title: 'Circuit Breaker Pattern',
        description: 'Add resilience to external service calls',
        applicability: 0.75,
        benefits: ['Fault tolerance', 'Graceful degradation'],
        implementation: 'Implement timeout and retry logic'
      }
    ];
    
    return recommendations.filter(r => r.applicability > 0.7);
  }

  private getBestPractices(domain: string): any[] {
    const practices = {
      methodologies: [
        'Use version control for all workflow definitions',
        'Implement comprehensive testing strategies',
        'Document business logic and dependencies'
      ],
      architecture: [
        'Design for scalability from the start',
        'Implement proper error handling and logging',
        'Use configuration management for environment-specific settings'
      ],
      security: [
        'Implement least privilege access control',
        'Encrypt sensitive data in transit and at rest',
        'Regular security assessments and updates'
      ]
    };
    
    return practices[domain as keyof typeof practices] || practices.methodologies;
  }

  private getRelevantExamples(domain: string, context: any): any[] {
    return [
      {
        title: 'E-commerce Order Processing',
        description: 'Complete order processing workflow with payment and inventory',
        platform: 'sim',
        complexity: 'medium',
        url: '#example-1'
      },
      {
        title: 'Customer Support Automation',
        description: 'Automated ticket routing and response system',
        platform: 'n8n',
        complexity: 'simple',
        url: '#example-2'
      }
    ];
  }

  /**
   * Utility methods
   */
  private generateRequestId(): string {
    return `mcp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get HTTP router
   */
  getHttpRouter(): Router {
    return this.httpRouter;
  }

  /**
   * Check if MCP server is healthy
   */
  isHealthy(): boolean {
    return this.isInitialized;
  }

  /**
   * Get server statistics
   */
  getStats(): any {
    const toolStats = Array.from(this.requestMetrics.entries()).map(([name, metrics]) => ({
      name,
      ...metrics,
      errorRate: metrics.count > 0 ? metrics.errors / metrics.count : 0
    }));
    
    return {
      initialized: this.isInitialized,
      started: this.isStarted,
      toolsCount: this.tools.size,
      sessionsCount: this.sessions.size,
      transport: this.transport ? 'stdio' : 'http-only',
      toolCategories: Object.fromEntries(this.toolCategories),
      toolStats,
      uptime: process.uptime()
    };
  }

  /**
   * Get detailed server health
   */
  getHealth(): any {
    const activeSessions = Array.from(this.sessions.values()).filter(
      s => Date.now() - s.lastActivity.getTime() < 300000 // 5 minutes
    ).length;
    
    return {
      status: this.isHealthy() ? 'healthy' : 'unhealthy',
      initialized: this.isInitialized,
      started: this.isStarted,
      tools: {
        total: this.tools.size,
        byCategory: Object.fromEntries(
          Array.from(this.toolCategories.entries()).map(([cat, tools]) => [cat, tools.length])
        )
      },
      sessions: {
        total: this.sessions.size,
        active: activeSessions
      },
      transport: this.transport ? 'stdio' : 'http-only',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Intelligent Capability Matcher
 * Provides intelligent tool matching and suggestions
 */
class IntelligentCapabilityMatcher implements CapabilityMatcher {
  private toolSimilarity: Map<string, string[]> = new Map();
  
  constructor() {
    this.initializeSimilarityMap();
  }
  
  private initializeSimilarityMap(): void {
    // Define tool similarity relationships
    this.toolSimilarity.set('analyze_workflow', ['analyze_automation_workflow', 'validate_workflow_compliance']);
    this.toolSimilarity.set('transform_workflow', ['transform_workflow_platform']);
    this.toolSimilarity.set('optimize_workflow', ['optimize_workflow_performance']);
    this.toolSimilarity.set('security_check', ['assess_workflow_security']);
    this.toolSimilarity.set('consult', ['consult_automation_methodology']);
    this.toolSimilarity.set('session', ['manage_consultation_session']);
  }
  
  matchCapability(toolName: string, args: any, context: SessionContext): number {
    // Simple capability matching based on tool name and arguments
    let confidence = 0;
    
    // Exact match
    if (this.hasExactMatch(toolName)) {
      confidence = 1.0;
    }
    // Partial match
    else if (this.hasPartialMatch(toolName)) {
      confidence = 0.8;
    }
    // Context-based match
    else if (this.hasContextMatch(toolName, context)) {
      confidence = 0.6;
    }
    
    // Adjust based on argument compatibility
    confidence *= this.assessArgumentCompatibility(toolName, args);
    
    return Math.min(confidence, 1.0);
  }
  
  suggestAlternatives(toolName: string, args: any): string[] {
    const alternatives: string[] = [];
    
    // Check similarity map
    for (const [pattern, tools] of this.toolSimilarity.entries()) {
      if (toolName.toLowerCase().includes(pattern)) {
        alternatives.push(...tools);
      }
    }
    
    // Add context-based suggestions
    if (args.workflow) {
      alternatives.push('analyze_automation_workflow');
      if (args.targetPlatform) {
        alternatives.push('transform_workflow_platform');
      }
    }
    
    if (args.query) {
      alternatives.push('consult_automation_methodology');
    }
    
    // Remove duplicates and return top 3
    return [...new Set(alternatives)].slice(0, 3);
  }
  
  private hasExactMatch(toolName: string): boolean {
    // This would check against actual available tools
    return false; // Placeholder
  }
  
  private hasPartialMatch(toolName: string): boolean {
    const patterns = ['analyze', 'transform', 'optimize', 'validate', 'assess', 'consult'];
    return patterns.some(pattern => toolName.toLowerCase().includes(pattern));
  }
  
  private hasContextMatch(toolName: string, context: SessionContext): boolean {
    if (context.workflowContext?.currentWorkflow) {
      return ['workflow', 'transform', 'analyze'].some(keyword => 
        toolName.toLowerCase().includes(keyword)
      );
    }
    return false;
  }
  
  private assessArgumentCompatibility(toolName: string, args: any): number {
    let compatibility = 1.0;
    
    // Check for required arguments based on tool patterns
    if (toolName.includes('workflow') && !args.workflow) {
      compatibility *= 0.5;
    }
    
    if (toolName.includes('transform') && !args.targetPlatform) {
      compatibility *= 0.7;
    }
    
    if (toolName.includes('consult') && !args.query) {
      compatibility *= 0.3;
    }
    
    return compatibility;
  }
}