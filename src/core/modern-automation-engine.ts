/**
 * Modern Automation Engine
 * Strategic integration of Convex Agentic Toolkit, Expert Systems, and Enhanced RAG
 * Based on the comprehensive research and design analysis
 */

import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { logger, loggers } from '../utils/logger.js';
import { config } from '../utils/environment.js';
import { ErrorHandler } from './error-handler.js';
import { MCPServer } from './mcp/mcp-server.js';
import { EnhancedRAGEngine } from './rag/enhanced-rag-engine.js';
import { APIRouter } from './api/api-router.js';
import { ExpertRouter } from './experts/expert-router.js';
import { ContextManager } from './context/context-manager.js';
import { SessionManager } from './session/session-manager.js';
import { SpecDrivenAutomation } from './spec/spec-driven-automation.js';

export interface EngineConfiguration {
  enableExpertRouting: boolean;
  enableAdvancedContext: boolean;
  enableConvexIntegration: boolean;
  enableSpecDriven: boolean;
  maxContextTokens: number;
  expertPoolSize: number;
}

export interface EngineStats {
  uptime: number;
  requestCount: number;
  expertRoutingEnabled: boolean;
  contextWindowSize: number;
  sessionCount: number;
  ragDocumentCount: number;
  averageResponseTime: number;
}

export class ModernAutomationEngine {
  private app: Application;
  private server: any;
  private errorHandler: ErrorHandler;
  private mcpServer: MCPServer;
  private ragEngine: EnhancedRAGEngine;
  private apiRouter: APIRouter;
  private expertRouter: ExpertRouter;
  private contextManager: ContextManager;
  private sessionManager: SessionManager;
  private specDrivenAutomation: SpecDrivenAutomation;
  
  private isInitialized = false;
  private isStarted = false;
  private configuration: EngineConfiguration;
  private stats: EngineStats;

  constructor(configuration?: Partial<EngineConfiguration>) {
    this.app = express();
    this.configuration = {
      enableExpertRouting: true,
      enableAdvancedContext: true,
      enableConvexIntegration: true,
      enableSpecDriven: true,
      maxContextTokens: 256000, // Qwen3-Coder inspired
      expertPoolSize: 8, // MoE inspired
      ...configuration
    };

    this.stats = {
      uptime: 0,
      requestCount: 0,
      expertRoutingEnabled: this.configuration.enableExpertRouting,
      contextWindowSize: this.configuration.maxContextTokens,
      sessionCount: 0,
      ragDocumentCount: 0,
      averageResponseTime: 0
    };

    this.initializeComponents();
  }

  /**
   * Initialize all modern components
   */
  private initializeComponents(): void {
    this.errorHandler = new ErrorHandler();
    this.mcpServer = new MCPServer();
    this.ragEngine = new EnhancedRAGEngine();
    this.apiRouter = new APIRouter();
    
    if (this.configuration.enableExpertRouting) {
      this.expertRouter = new ExpertRouter(this.configuration.expertPoolSize);
    }
    
    if (this.configuration.enableAdvancedContext) {
      this.contextManager = new ContextManager(this.configuration.maxContextTokens);
    }
    
    if (this.configuration.enableConvexIntegration) {
      this.sessionManager = new SessionManager();
    }
    
    if (this.configuration.enableSpecDriven) {
      this.specDrivenAutomation = new SpecDrivenAutomation();
    }
  }

  /**
   * Initialize all components with modern architecture
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('ModernAutomationEngine already initialized');
      return;
    }

    try {
      loggers.system('🚀 Initializing Modern Automation Engine components...');

      // Initialize error handler first
      await this.errorHandler.initialize();
      loggers.system('✅ Error handler initialized');

      // Setup Express middleware
      this.setupModernMiddleware();
      loggers.system('✅ Modern Express middleware configured');

      // Initialize Enhanced RAG engine
      await this.ragEngine.initialize();
      loggers.system('✅ Enhanced RAG engine initialized');
      this.stats.ragDocumentCount = await this.ragEngine.getDocumentCount();

      // Initialize Expert Router if enabled
      if (this.configuration.enableExpertRouting && this.expertRouter) {
        await this.expertRouter.initialize();
        loggers.system('✅ Expert routing system initialized');
      }

      // Initialize Advanced Context Manager if enabled
      if (this.configuration.enableAdvancedContext && this.contextManager) {
        await this.contextManager.initialize();
        loggers.system('✅ Advanced context management initialized');
      }

      // Initialize Session Manager if enabled
      if (this.configuration.enableConvexIntegration && this.sessionManager) {
        await this.sessionManager.initialize();
        loggers.system('✅ Convex session management initialized');
      }

      // Initialize Spec-Driven Automation if enabled
      if (this.configuration.enableSpecDriven && this.specDrivenAutomation) {
        await this.specDrivenAutomation.initialize();
        loggers.system('✅ Spec-driven automation initialized');
      }

      // Initialize MCP server
      await this.mcpServer.initialize();
      loggers.system('✅ MCP server initialized');

      // Initialize API router
      await this.apiRouter.initialize();
      loggers.system('✅ API router initialized');

      // Setup modern routes
      this.setupModernRoutes();
      loggers.system('✅ Modern routes configured');

      // Setup error handling middleware (must be last)
      this.setupErrorHandling();
      loggers.system('✅ Error handling middleware configured');

      this.isInitialized = true;
      this.stats.uptime = Date.now();
      loggers.system('🎉 Modern Automation Engine initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize Modern Automation Engine', error as Error);
      throw error;
    }
  }

  /**
   * Start the modern engine
   */
  async start(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('ModernAutomationEngine must be initialized before starting');
    }

    if (this.isStarted) {
      logger.warn('ModernAutomationEngine already started');
      return;
    }

    try {
      // Start MCP server
      await this.mcpServer.start();
      loggers.system('✅ MCP server started');

      // Start HTTP server with enhanced configuration
      this.server = this.app.listen(config.server.port, config.server.host, () => {
        loggers.system(`🚀 Modern HTTP server listening on ${config.server.host}:${config.server.port}`);
      });

      // Configure enhanced server settings
      this.server.timeout = 60000; // 60 seconds for complex operations
      this.server.keepAliveTimeout = 120000; // 120 seconds
      this.server.headersTimeout = 125000; // 125 seconds

      this.isStarted = true;
      loggers.system('🎉 Modern Automation Engine started successfully');

    } catch (error) {
      loggers.error('Failed to start Modern Automation Engine', error as Error);
      throw error;
    }
  }

  /**
   * Shutdown the engine gracefully
   */
  async shutdown(): Promise<void> {
    loggers.system('🛑 Shutting down Modern Automation Engine...');

    try {
      // Stop HTTP server
      if (this.server) {
        await new Promise<void>((resolve, reject) => {
          this.server.close((error: any) => {
            if (error) {
              reject(error);
            } else {
              resolve();
            }
          });
        });
        loggers.system('✅ HTTP server stopped');
      }

      // Stop modern components
      if (this.specDrivenAutomation) {
        await this.specDrivenAutomation.shutdown();
        loggers.system('✅ Spec-driven automation stopped');
      }

      if (this.sessionManager) {
        await this.sessionManager.shutdown();
        loggers.system('✅ Session manager stopped');
      }

      if (this.contextManager) {
        await this.contextManager.shutdown();
        loggers.system('✅ Context manager stopped');
      }

      if (this.expertRouter) {
        await this.expertRouter.shutdown();
        loggers.system('✅ Expert router stopped');
      }

      // Stop MCP server
      if (this.mcpServer) {
        await this.mcpServer.shutdown();
        loggers.system('✅ MCP server stopped');
      }

      // Stop Enhanced RAG engine
      if (this.ragEngine) {
        await this.ragEngine.shutdown();
        loggers.system('✅ Enhanced RAG engine stopped');
      }

      loggers.system('🎉 Modern Automation Engine shutdown completed');

    } catch (error) {
      loggers.error('Error during shutdown', error as Error);
      throw error;
    }
  }

  /**
   * Setup modern Express middleware
   */
  private setupModernMiddleware(): void {
    // Enhanced security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "wss:", "https:"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    }));

    // Enhanced CORS configuration
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Session-ID', 'X-Expert-Route'],
      credentials: true
    }));

    // Enhanced body parsing middleware
    this.app.use(express.json({ 
      limit: '50mb', // Increased for large workflow files
      verify: (req, res, buf) => {
        (req as any).rawBody = buf;
      }
    }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));

    // Modern request logging middleware with stats
    this.app.use((req, res, next) => {
      const start = Date.now();
      this.stats.requestCount++;
      
      res.on('finish', () => {
        const duration = Date.now() - start;
        
        // Update average response time
        this.stats.averageResponseTime = 
          (this.stats.averageResponseTime + duration) / 2;
        
        loggers.api(`${req.method} ${req.path}`, {
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          duration,
          userAgent: req.get('User-Agent'),
          ip: req.ip,
          expertRoute: req.get('X-Expert-Route'),
          sessionId: req.get('X-Session-ID')
        });
      });
      
      next();
    });

    // Enhanced health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime(),
        engineUptime: Date.now() - this.stats.uptime,
        services: {
          mcpServer: this.mcpServer.isHealthy(),
          ragEngine: this.ragEngine.isHealthy(),
          expertRouter: this.expertRouter?.isHealthy() || false,
          contextManager: this.contextManager?.isHealthy() || false,
          sessionManager: this.sessionManager?.isHealthy() || false,
          specDrivenAutomation: this.specDrivenAutomation?.isHealthy() || false
        },
        stats: this.stats,
        configuration: this.configuration
      });
    });
  }

  /**
   * Setup modern API routes
   */
  private setupModernRoutes(): void {
    // Enhanced API routes
    this.app.use('/api', this.apiRouter.getRouter());

    // MCP routes (if HTTP transport is enabled)
    this.app.use('/mcp', this.mcpServer.getHttpRouter());

    // Expert routing endpoint
    if (this.configuration.enableExpertRouting && this.expertRouter) {
      this.app.use('/experts', this.expertRouter.getRouter());
    }

    // Spec-driven automation endpoints
    if (this.configuration.enableSpecDriven && this.specDrivenAutomation) {
      this.app.use('/spec', this.specDrivenAutomation.getRouter());
    }

    // Modern documentation route
    this.app.get('/docs', (req, res) => {
      res.json({
        title: 'SIM-MCP Modern Automation Engine API',
        version: process.env.npm_package_version || '1.0.0',
        description: 'PhD-level automation consulting engine with modern architecture',
        capabilities: {
          expertRouting: this.configuration.enableExpertRouting,
          advancedContext: this.configuration.enableAdvancedContext,
          convexIntegration: this.configuration.enableConvexIntegration,
          specDriven: this.configuration.enableSpecDriven
        },
        endpoints: {
          health: 'GET /health',
          api: 'GET /api/*',
          mcp: 'POST /mcp',
          experts: 'GET /experts/*',
          spec: 'POST /spec/*',
          docs: 'GET /docs',
          stats: 'GET /stats'
        },
        documentation: 'https://github.com/your-repo/sim-mcp-automation-engine'
      });
    });

    // Modern stats endpoint
    this.app.get('/stats', (req, res) => {
      res.json({
        engine: this.stats,
        components: {
          rag: this.ragEngine.getStats(),
          expert: this.expertRouter?.getStats() || null,
          context: this.contextManager?.getStats() || null,
          session: this.sessionManager?.getStats() || null
        }
      });
    });

    // Catch-all route for 404s
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Route ${req.method} ${req.originalUrl} not found`,
          timestamp: new Date().toISOString(),
          availableEndpoints: ['/health', '/api', '/mcp', '/experts', '/spec', '/docs', '/stats']
        }
      });
    });
  }

  /**
   * Setup error handling middleware
   */
  private setupErrorHandling(): void {
    // Global error handler (must be last middleware)
    this.app.use(this.errorHandler.getExpressHandler());
  }

  /**
   * Get Express app instance (for testing)
   */
  getApp(): Application {
    return this.app;
  }

  /**
   * Check if modern engine is healthy
   */
  isHealthy(): boolean {
    const coreHealthy = this.isInitialized && 
                       this.isStarted && 
                       this.mcpServer.isHealthy() && 
                       this.ragEngine.isHealthy();

    const optionalHealthy = (!this.expertRouter || this.expertRouter.isHealthy()) &&
                           (!this.contextManager || this.contextManager.isHealthy()) &&
                           (!this.sessionManager || this.sessionManager.isHealthy()) &&
                           (!this.specDrivenAutomation || this.specDrivenAutomation.isHealthy());

    return coreHealthy && optionalHealthy;
  }

  /**
   * Get engine configuration
   */
  getConfiguration(): EngineConfiguration {
    return { ...this.configuration };
  }

  /**
   * Get engine statistics
   */
  getStats(): EngineStats {
    return { 
      ...this.stats,
      uptime: Date.now() - this.stats.uptime
    };
  }

  /**
   * Update engine configuration (runtime)
   */
  async updateConfiguration(newConfig: Partial<EngineConfiguration>): Promise<void> {
    loggers.system('Updating engine configuration', { newConfig });
    
    const oldConfig = { ...this.configuration };
    this.configuration = { ...this.configuration, ...newConfig };
    
    // Handle configuration changes that require component reinitialization
    try {
      if (oldConfig.maxContextTokens !== this.configuration.maxContextTokens && this.contextManager) {
        await this.contextManager.updateMaxTokens(this.configuration.maxContextTokens);
        this.stats.contextWindowSize = this.configuration.maxContextTokens;
      }

      if (oldConfig.expertPoolSize !== this.configuration.expertPoolSize && this.expertRouter) {
        await this.expertRouter.updatePoolSize(this.configuration.expertPoolSize);
      }

      loggers.system('Engine configuration updated successfully');
    } catch (error) {
      loggers.error('Failed to update engine configuration', error as Error);
      this.configuration = oldConfig; // Rollback
      throw error;
    }
  }
}