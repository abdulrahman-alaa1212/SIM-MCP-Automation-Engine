/**
 * Main Automation Engine
 * Orchestrates all components of the SIM-MCP Automation Engine
 */

import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { logger, loggers } from '../utils/logger.js';
import { config } from '../utils/environment.js';
import { ErrorHandler } from './error-handler.js';
import { MCPServer } from './mcp/mcp-server.js';
import { RAGEngine } from './rag/rag-engine.js';
import { APIRouter } from './api/api-router.js';

export class AutomationEngine {
  private app: Application;
  private server: any;
  private errorHandler: ErrorHandler;
  private mcpServer: MCPServer;
  private ragEngine: RAGEngine;
  private apiRouter: APIRouter;
  private isInitialized = false;
  private isStarted = false;

  constructor() {
    this.app = express();
    this.errorHandler = new ErrorHandler();
    this.mcpServer = new MCPServer();
    this.ragEngine = new RAGEngine();
    this.apiRouter = new APIRouter();
  }

  /**
   * Initialize all components
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('AutomationEngine already initialized');
      return;
    }

    try {
      loggers.system('Initializing Automation Engine components...');

      // Initialize error handler first
      await this.errorHandler.initialize();
      loggers.system('✅ Error handler initialized');

      // Setup Express middleware
      this.setupMiddleware();
      loggers.system('✅ Express middleware configured');

      // Initialize RAG engine
      await this.ragEngine.initialize();
      loggers.system('✅ RAG engine initialized');

      // Initialize MCP server
      await this.mcpServer.initialize();
      loggers.system('✅ MCP server initialized');

      // Initialize API router
      await this.apiRouter.initialize();
      loggers.system('✅ API router initialized');

      // Setup routes
      this.setupRoutes();
      loggers.system('✅ Routes configured');

      // Setup error handling middleware (must be last)
      this.setupErrorHandling();
      loggers.system('✅ Error handling middleware configured');

      this.isInitialized = true;
      loggers.system('🎉 Automation Engine initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize Automation Engine', error as Error);
      throw error;
    }
  }

  /**
   * Start the server
   */
  async start(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('AutomationEngine must be initialized before starting');
    }

    if (this.isStarted) {
      logger.warn('AutomationEngine already started');
      return;
    }

    try {
      // Start MCP server
      await this.mcpServer.start();
      loggers.system('✅ MCP server started');

      // Start HTTP server
      this.server = this.app.listen(config.server.port, config.server.host, () => {
        loggers.system(`🚀 HTTP server listening on ${config.server.host}:${config.server.port}`);
      });

      // Configure server timeouts
      this.server.timeout = 30000; // 30 seconds
      this.server.keepAliveTimeout = 65000; // 65 seconds
      this.server.headersTimeout = 66000; // 66 seconds

      this.isStarted = true;
      loggers.system('🎉 Automation Engine started successfully');

    } catch (error) {
      loggers.error('Failed to start Automation Engine', error as Error);
      throw error;
    }
  }

  /**
   * Shutdown the engine gracefully
   */
  async shutdown(): Promise<void> {
    loggers.system('🛑 Shutting down Automation Engine...');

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

      // Stop MCP server
      if (this.mcpServer) {
        await this.mcpServer.shutdown();
        loggers.system('✅ MCP server stopped');
      }

      // Stop RAG engine
      if (this.ragEngine) {
        await this.ragEngine.shutdown();
        loggers.system('✅ RAG engine stopped');
      }

      loggers.system('🎉 Automation Engine shutdown completed');

    } catch (error) {
      loggers.error('Error during shutdown', error as Error);
      throw error;
    }
  }

  /**
   * Setup Express middleware
   */
  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      }
    }));

    // CORS configuration
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      credentials: true
    }));

    // Body parsing middleware
    this.app.use(express.json({ 
      limit: '10mb',
      verify: (req, res, buf) => {
        // Store raw body for webhook verification if needed
        (req as any).rawBody = buf;
      }
    }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging middleware
    this.app.use((req, res, next) => {
      const start = Date.now();
      
      res.on('finish', () => {
        const duration = Date.now() - start;
        loggers.api(`${req.method} ${req.path}`, {
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          duration,
          userAgent: req.get('User-Agent'),
          ip: req.ip
        });
      });
      
      next();
    });

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime(),
        services: {
          mcpServer: this.mcpServer.isHealthy(),
          ragEngine: this.ragEngine.isHealthy()
        }
      });
    });
  }

  /**
   * Setup API routes
   */
  private setupRoutes(): void {
    // API routes
    this.app.use('/api', this.apiRouter.getRouter());

    // MCP routes (if HTTP transport is enabled)
    this.app.use('/mcp', this.mcpServer.getHttpRouter());

    // Documentation route
    this.app.get('/docs', (req, res) => {
      res.json({
        title: 'SIM-MCP Automation Engine API',
        version: process.env.npm_package_version || '1.0.0',
        description: 'PhD-level automation consulting engine',
        endpoints: {
          health: 'GET /health',
          api: 'GET /api/*',
          mcp: 'POST /mcp',
          docs: 'GET /docs'
        },
        documentation: 'https://github.com/your-repo/sim-mcp-automation-engine'
      });
    });

    // Catch-all route for 404s
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Route ${req.method} ${req.originalUrl} not found`,
          timestamp: new Date().toISOString()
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
   * Check if engine is healthy
   */
  isHealthy(): boolean {
    return this.isInitialized && 
           this.isStarted && 
           this.mcpServer.isHealthy() && 
           this.ragEngine.isHealthy();
  }
}