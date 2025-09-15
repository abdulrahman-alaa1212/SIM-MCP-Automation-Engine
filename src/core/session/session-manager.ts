/**
 * Session Manager with Convex-inspired Agent Memory
 * Persistent conversation threads and context management
 */

import { Router } from 'express';
import { logger, loggers } from '../../utils/logger.js';
import { ErrorHandler, AutomationError, ErrorContext } from '../error-handler.js';

export interface SessionContext {
  sessionId: string;
  userId?: string;
  metadata: SessionMetadata;
  conversationHistory: ConversationEntry[];
  persistentMemory: Map<string, any>;
  createdAt: Date;
  lastActiveAt: Date;
  expiresAt?: Date;
}

export interface SessionMetadata {
  platform?: string;
  workflowType?: string;
  expertiseLevel?: string;
  preferences?: Record<string, any>;
  tags?: string[];
}

export interface ConversationEntry {
  id: string;
  timestamp: Date;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: {
    expertId?: string;
    confidence?: number;
    processingTime?: number;
    contextTokens?: number;
  };
}

export interface SessionQuery {
  sessionId: string;
  message: string;
  context?: any;
  preserveContext?: boolean;
}

export interface SessionResponse {
  sessionId: string;
  response: string;
  conversationId: string;
  metadata: {
    expertUsed?: string;
    confidence?: number;
    memoryUsed?: string[];
    contextTokens?: number;
    responseTime: number;
  };
}

export interface SessionStats {
  totalSessions: number;
  activeSessions: number;
  averageSessionDuration: number;
  memoryUsage: number;
  conversationCount: number;
  expertUtilization: Record<string, number>;
}

export class SessionManager {
  private sessions: Map<string, SessionContext> = new Map();
  private errorHandler: ErrorHandler;
  private router: Router;
  private isInitialized = false;

  // Configuration
  private config = {
    maxSessions: 1000,
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
    maxConversationHistory: 100,
    memoryCleanupInterval: 5 * 60 * 1000, // 5 minutes
    persistenceEnabled: true
  };

  // Statistics
  private stats: SessionStats = {
    totalSessions: 0,
    activeSessions: 0,
    averageSessionDuration: 0,
    memoryUsage: 0,
    conversationCount: 0,
    expertUtilization: {}
  };

  constructor() {
    this.errorHandler = new ErrorHandler();
    this.router = Router();
    this.setupRoutes();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Session Manager already initialized');
      return;
    }

    try {
      loggers.system('🚀 Initializing Session Manager...');

      await this.errorHandler.initialize();
      
      // Setup periodic cleanup
      this.setupPeriodicCleanup();
      
      // Setup memory monitoring
      this.setupMemoryMonitoring();
      
      // Load persisted sessions if enabled
      if (this.config.persistenceEnabled) {
        await this.loadPersistedSessions();
      }
      
      this.isInitialized = true;
      loggers.system('🎉 Session Manager initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize Session Manager', error as Error);
      throw error;
    }
  }

  /**
   * Create a new session with persistent memory
   */
  async createSession(userId?: string, metadata?: SessionMetadata): Promise<string> {
    const sessionId = this.generateSessionId();
    const now = new Date();

    const session: SessionContext = {
      sessionId,
      userId,
      metadata: metadata || {},
      conversationHistory: [],
      persistentMemory: new Map(),
      createdAt: now,
      lastActiveAt: now,
      expiresAt: new Date(now.getTime() + this.config.sessionTimeout)
    };

    this.sessions.set(sessionId, session);
    this.stats.totalSessions++;
    this.stats.activeSessions++;

    loggers.system('Session created', {
      sessionId,
      userId,
      metadata,
      totalSessions: this.stats.totalSessions
    });

    // Persist session if enabled
    if (this.config.persistenceEnabled) {
      await this.persistSession(session);
    }

    return sessionId;
  }

  /**
   * Process a query within a session context
   */
  async processSessionQuery(query: SessionQuery): Promise<SessionResponse> {
    const startTime = Date.now();
    
    const context: ErrorContext = {
      operation: 'process_session_query',
      component: 'session_manager',
      metadata: { sessionId: query.sessionId }
    };

    try {
      // Get or create session
      let session = this.sessions.get(query.sessionId);
      if (!session) {
        // Create new session if it doesn't exist
        const newSessionId = await this.createSession();
        session = this.sessions.get(newSessionId)!;
      }

      // Update session activity
      session.lastActiveAt = new Date();

      // Create conversation entry for user message
      const userEntry: ConversationEntry = {
        id: this.generateConversationId(),
        timestamp: new Date(),
        role: 'user',
        content: query.message
      };

      // Add to conversation history
      session.conversationHistory.push(userEntry);
      this.trimConversationHistory(session);

      // Assemble context from session memory and history
      const assembledContext = await this.assembleSessionContext(session, query);

      // Process the query (this would integrate with Expert Router)
      const response = await this.processWithSessionMemory(session, query, assembledContext);

      // Create conversation entry for assistant response
      const assistantEntry: ConversationEntry = {
        id: this.generateConversationId(),
        timestamp: new Date(),
        role: 'assistant',
        content: response.response,
        metadata: response.metadata
      };

      session.conversationHistory.push(assistantEntry);
      this.stats.conversationCount += 2; // User + Assistant

      // Update persistent memory if needed
      await this.updateSessionMemory(session, query, response);

      // Persist session changes
      if (this.config.persistenceEnabled) {
        await this.persistSession(session);
      }

      const processingTime = Date.now() - startTime;

      loggers.system('Session query processed', {
        sessionId: session.sessionId,
        conversationLength: session.conversationHistory.length,
        memoryKeys: session.persistentMemory.size,
        processingTime
      });

      return {
        ...response,
        sessionId: session.sessionId,
        conversationId: assistantEntry.id,
        metadata: {
          ...response.metadata,
          responseTime: processingTime
        }
      };

    } catch (error) {
      await this.errorHandler.handleError(error as Error, context);
      throw error;
    }
  }

  /**
   * Assemble context from session memory and conversation history
   */
  private async assembleSessionContext(session: SessionContext, query: SessionQuery): Promise<any> {
    const context = {
      sessionId: session.sessionId,
      userId: session.userId,
      metadata: session.metadata,
      conversationHistory: session.conversationHistory.slice(-10), // Last 10 entries
      relevantMemory: {},
      currentQuery: query.message
    };

    // Extract relevant memory based on query
    const queryKeywords = this.extractKeywords(query.message);
    for (const [key, value] of session.persistentMemory.entries()) {
      if (queryKeywords.some(keyword => key.toLowerCase().includes(keyword.toLowerCase()))) {
        (context.relevantMemory as any)[key] = value;
      }
    }

    return context;
  }

  /**
   * Process query with session memory integration
   */
  private async processWithSessionMemory(
    session: SessionContext, 
    query: SessionQuery, 
    context: any
  ): Promise<SessionResponse> {
    // This would integrate with the Expert Router and RAG Engine
    // For now, providing a structured response format

    const response = `Session-aware response for: ${query.message}
    
    Session Context:
    - Session ID: ${session.sessionId}
    - Conversation entries: ${session.conversationHistory.length}
    - Memory keys: ${session.persistentMemory.size}
    - User preferences: ${JSON.stringify(session.metadata)}
    
    Memory Integration:
    ${Object.keys(context.relevantMemory).length > 0 ? 
      `Relevant memory found: ${Object.keys(context.relevantMemory).join(', ')}` :
      'No specific memory context for this query'
    }`;

    return {
      sessionId: session.sessionId,
      response,
      conversationId: this.generateConversationId(),
      metadata: {
        confidence: 0.85,
        memoryUsed: Object.keys(context.relevantMemory),
        contextTokens: this.estimateTokens(JSON.stringify(context)),
        responseTime: 0 // Will be set by caller
      }
    };
  }

  /**
   * Update session memory based on conversation
   */
  private async updateSessionMemory(
    session: SessionContext, 
    query: SessionQuery, 
    response: SessionResponse
  ): Promise<void> {
    try {
      // Extract and store important information
      const keywords = this.extractKeywords(query.message);
      const entities = this.extractEntities(query.message);

      // Store user preferences
      if (query.message.toLowerCase().includes('prefer') || query.message.toLowerCase().includes('like')) {
        const preferenceKey = `preference_${Date.now()}`;
        session.persistentMemory.set(preferenceKey, {
          query: query.message,
          timestamp: new Date(),
          type: 'preference'
        });
      }

      // Store workflow-related information
      if (keywords.some(k => ['workflow', 'automation', 'sim', 'n8n'].includes(k.toLowerCase()))) {
        const workflowKey = `workflow_context_${Date.now()}`;
        session.persistentMemory.set(workflowKey, {
          query: query.message,
          response: response.response,
          keywords,
          entities,
          timestamp: new Date(),
          type: 'workflow'
        });
      }

      // Cleanup old memory if needed
      if (session.persistentMemory.size > 50) {
        await this.cleanupSessionMemory(session);
      }

    } catch (error) {
      loggers.error('Failed to update session memory', error as Error, {
        sessionId: session.sessionId
      });
    }
  }

  /**
   * Extract keywords from text
   */
  private extractKeywords(text: string): string[] {
    const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'how', 'what', 'when', 'where', 'why', 'can', 'could', 'would', 'should']);
    
    return text
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2 && !commonWords.has(word))
      .slice(0, 10); // Top 10 keywords
  }

  /**
   * Extract entities from text (simplified)
   */
  private extractEntities(text: string): string[] {
    const entityPatterns = [
      /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g, // Proper nouns
      /\b\w+\.ai\b/g, // AI platforms
      /\bn8n\b/gi, // n8n platform
      /\bsim\b/gi, // SIM platform
      /\bapi\b/gi // API references
    ];

    const entities: string[] = [];
    for (const pattern of entityPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        entities.push(...matches);
      }
    }

    return [...new Set(entities)]; // Remove duplicates
  }

  /**
   * Get session by ID
   */
  getSession(sessionId: string): SessionContext | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Update session metadata
   */
  async updateSessionMetadata(sessionId: string, metadata: Partial<SessionMetadata>): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new AutomationError(
        'Session not found',
        'SESSION_NOT_FOUND',
        404,
        { operation: 'update_session_metadata', component: 'session_manager', sessionId },
        'The specified session does not exist.',
        ['Check the session ID', 'Create a new session']
      );
    }

    session.metadata = { ...session.metadata, ...metadata };
    session.lastActiveAt = new Date();

    if (this.config.persistenceEnabled) {
      await this.persistSession(session);
    }

    loggers.system('Session metadata updated', { sessionId, metadata });
  }

  /**
   * Delete session and cleanup
   */
  async deleteSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      this.sessions.delete(sessionId);
      this.stats.activeSessions--;
      
      loggers.system('Session deleted', { sessionId });
    }
  }

  private setupRoutes(): void {
    // Create session
    this.router.post('/create', async (req, res) => {
      try {
        const { userId, metadata } = req.body;
        const sessionId = await this.createSession(userId, metadata);
        res.json({ success: true, sessionId });
      } catch (error) {
        res.status(500).json({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Session creation failed'
        });
      }
    });

    // Process query
    this.router.post('/query', async (req, res) => {
      try {
        const query: SessionQuery = req.body;
        const response = await this.processSessionQuery(query);
        res.json({ success: true, data: response });
      } catch (error) {
        res.status(500).json({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Query processing failed'
        });
      }
    });

    // Get session info
    this.router.get('/:sessionId', (req, res) => {
      const session = this.getSession(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }

      return res.json({
        success: true,
        data: {
          sessionId: session.sessionId,
          metadata: session.metadata,
          conversationCount: session.conversationHistory.length,
          memoryKeys: session.persistentMemory.size,
          createdAt: session.createdAt,
          lastActiveAt: session.lastActiveAt
        }
      });
    });

    // Update session metadata
    this.router.patch('/:sessionId/metadata', async (req, res) => {
      try {
        await this.updateSessionMetadata(req.params.sessionId, req.body);
        res.json({ success: true });
      } catch (error) {
        res.status(error instanceof AutomationError ? error.statusCode : 500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Metadata update failed'
        });
      }
    });

    // Delete session
    this.router.delete('/:sessionId', async (req, res) => {
      try {
        await this.deleteSession(req.params.sessionId);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : 'Session deletion failed'
        });
      }
    });

    // Get stats
    this.router.get('/stats', (req, res) => {
      res.json({ success: true, data: this.getStats() });
    });
  }

  private setupPeriodicCleanup(): void {
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, this.config.memoryCleanupInterval);
  }

  private setupMemoryMonitoring(): void {
    setInterval(() => {
      this.updateMemoryStats();
    }, 60000); // Every minute
  }

  private async loadPersistedSessions(): Promise<void> {
    // Implementation would load from persistent storage
    loggers.system('Persistent session loading not implemented');
  }

  private async persistSession(session: SessionContext): Promise<void> {
    // Implementation would save to persistent storage
    // For now, just log
    loggers.system('Session persistence not implemented', {
      sessionId: session.sessionId
    });
  }

  private cleanupExpiredSessions(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.expiresAt && session.expiresAt.getTime() < now) {
        this.sessions.delete(sessionId);
        this.stats.activeSessions--;
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      loggers.system(`Cleaned up ${cleanedCount} expired sessions`);
    }
  }

  private async cleanupSessionMemory(session: SessionContext): Promise<void> {
    // Remove oldest memory entries
    const entries = Array.from(session.persistentMemory.entries());
    const sortedEntries = entries.sort((a, b) => {
      const aTime = a[1].timestamp?.getTime() || 0;
      const bTime = b[1].timestamp?.getTime() || 0;
      return aTime - bTime;
    });

    // Keep only the most recent 30 entries
    const toKeep = sortedEntries.slice(-30);
    session.persistentMemory.clear();
    
    for (const [key, value] of toKeep) {
      session.persistentMemory.set(key, value);
    }

    loggers.system('Session memory cleaned up', {
      sessionId: session.sessionId,
      entriesRemoved: entries.length - toKeep.length,
      entriesKept: toKeep.length
    });
  }

  private trimConversationHistory(session: SessionContext): void {
    if (session.conversationHistory.length > this.config.maxConversationHistory) {
      session.conversationHistory = session.conversationHistory.slice(-this.config.maxConversationHistory);
    }
  }

  private updateMemoryStats(): void {
    let totalMemoryEntries = 0;
    for (const session of this.sessions.values()) {
      totalMemoryEntries += session.persistentMemory.size;
    }
    
    this.stats.memoryUsage = totalMemoryEntries;
    this.stats.activeSessions = this.sessions.size;
  }

  private generateSessionId(): string {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateConversationId(): string {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  getRouter(): Router {
    return this.router;
  }

  isHealthy(): boolean {
    return this.isInitialized && this.sessions.size <= this.config.maxSessions;
  }

  getStats(): SessionStats {
    return { ...this.stats };
  }

  async shutdown(): Promise<void> {
    loggers.system('🛑 Shutting down Session Manager...');
    
    try {
      // Persist all active sessions if enabled
      if (this.config.persistenceEnabled) {
        for (const session of this.sessions.values()) {
          await this.persistSession(session);
        }
      }
      
      this.sessions.clear();
      loggers.system('🎉 Session Manager shutdown completed');
    } catch (error) {
      loggers.error('Error during Session Manager shutdown', error as Error);
      throw error;
    }
  }
}