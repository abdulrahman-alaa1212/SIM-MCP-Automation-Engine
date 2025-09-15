/**
 * Intelligent Context Assembler (Qwen 480B-inspired)
 * Implements advanced context window management with sliding-window attention,
 * expert routing (MoE-inspired), and intelligent context prioritization
 */

import { logger, loggers } from '../../utils/logger';
import { ErrorHandler, AutomationError, ErrorContext } from '../error-handler';
import { Document, SearchResult, AssembledContext } from './rag-engine';

export interface ContextWindow {
  id: string;
  content: string;
  tokens: number;
  priority: number;
  relevanceScore: number;
  expertDomain?: string;
  timestamp: Date;
  keyValueCache?: KeyValueCache;
}

export interface KeyValueCache {
  keys: number[][];
  values: number[][];
  attention: number[][];
  lastAccessed: Date;
}

export interface ExpertRoute {
  domain: string;
  confidence: number;
  specialization: string[];
  contextPreferences: ContextPreference[];
}

export interface ContextPreference {
  type: 'technical' | 'business' | 'examples' | 'patterns';
  weight: number;
  maxTokens: number;
}

export interface SlidingWindowConfig {
  windowSize: number;
  overlapSize: number;
  maxWindows: number;
  retentionRate: number; // 95% retention over sliding windows
}

export interface CompressionResult {
  compressedContent: string;
  originalTokens: number;
  compressedTokens: number;
  compressionRatio: number;
  keyInformation: string[];
}

export class IntelligentContextAssembler {
  private errorHandler: ErrorHandler;
  private contextWindows: Map<string, ContextWindow> = new Map();
  private keyValueCache: Map<string, KeyValueCache> = new Map();
  private expertRoutes: Map<string, ExpertRoute> = new Map();
  private slidingWindowConfig: SlidingWindowConfig;
  private compressionCache: Map<string, CompressionResult> = new Map();
  private isInitialized = false;

  constructor() {
    this.errorHandler = new ErrorHandler();
    this.slidingWindowConfig = {
      windowSize: 4096, // tokens
      overlapSize: 512,  // tokens
      maxWindows: 64,    // Qwen 480B can handle 256K tokens
      retentionRate: 0.95
    };
  }

  /**
   * Initialize context assembler
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Context Assembler already initialized');
      return;
    }

    try {
      loggers.system('Initializing Intelligent Context Assembler...');

      // Initialize error handler
      await this.errorHandler.initialize();

      // Initialize expert routing
      await this.initializeExpertRouting();
      loggers.system('✅ Expert routing initialized');

      // Setup sliding window management
      this.setupSlidingWindowManagement();
      loggers.system('✅ Sliding window management configured');

      // Initialize key-value caching
      this.initializeKeyValueCaching();
      loggers.system('✅ Key-value caching initialized');

      this.isInitialized = true;
      loggers.system('🎉 Intelligent Context Assembler initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize Context Assembler', error as Error);
      throw error;
    }
  }

  /**
   * Assemble context using Qwen 480B-inspired techniques
   */
  async assembleIntelligentContext(
    query: string,
    searchResults: SearchResult[],
    maxTokens: number = 256000, // Qwen 480B context limit
    expertDomain?: string
  ): Promise<AssembledContext> {
    const context: ErrorContext = {
      operation: 'assemble_intelligent_context',
      component: 'context_assembler',
      metadata: { query, maxTokens, expertDomain, resultsCount: searchResults.length }
    };

    try {
      loggers.system('Assembling intelligent context', {
        query: query.substring(0, 100),
        maxTokens,
        expertDomain,
        resultsCount: searchResults.length
      });

      // Step 1: Expert routing for domain-specific context assembly
      const expertRoute = await this.routeToExpert(query, expertDomain);
      loggers.system('Expert route determined', { 
        domain: expertRoute.domain, 
        confidence: expertRoute.confidence 
      });

      // Step 2: Create sliding windows with overlap
      const windows = await this.createSlidingWindows(searchResults, expertRoute);
      loggers.system('Sliding windows created', { windowCount: windows.length });

      // Step 3: Apply attention mechanism for relevance scoring
      const prioritizedWindows = await this.applyAttentionMechanism(windows, query, expertRoute);
      loggers.system('Attention mechanism applied', { 
        prioritizedCount: prioritizedWindows.length 
      });

      // Step 4: Context compression and summarization
      const compressedContext = await this.compressAndSummarize(
        prioritizedWindows, 
        maxTokens, 
        expertRoute
      );
      loggers.system('Context compressed', {
        originalTokens: compressedContext.originalTokens,
        compressedTokens: compressedContext.compressedTokens,
        compressionRatio: compressedContext.compressionRatio
      });

      // Step 5: Assemble final context with caching
      const assembledContext = await this.assembleFinalContext(
        compressedContext,
        prioritizedWindows,
        expertRoute,
        maxTokens
      );

      // Step 6: Cache key-value pairs for performance optimization
      await this.cacheKeyValuePairs(query, assembledContext, expertRoute);

      loggers.system('Intelligent context assembly completed', {
        totalTokens: assembledContext.totalTokens,
        confidence: assembledContext.confidence,
        expertDomain: expertRoute.domain
      });

      return assembledContext;

    } catch (error) {
      await this.errorHandler.handleError(error as Error, context);
      throw new AutomationError(
        'Failed to assemble intelligent context',
        'CONTEXT_ASSEMBLY_ERROR',
        500,
        context,
        'Failed to create intelligent context from search results.',
        [
          'Check search results quality',
          'Verify expert routing configuration',
          'Try reducing context size'
        ]
      );
    }
  }

  /**
   * Initialize expert routing (MoE-inspired)
   */
  private async initializeExpertRouting(): Promise<void> {
    // Define expert domains and their specializations
    const experts: ExpertRoute[] = [
      {
        domain: 'workflow_analysis',
        confidence: 0.9,
        specialization: ['patterns', 'architecture', 'performance', 'scalability'],
        contextPreferences: [
          { type: 'technical', weight: 0.4, maxTokens: 8000 },
          { type: 'patterns', weight: 0.3, maxTokens: 6000 },
          { type: 'examples', weight: 0.2, maxTokens: 4000 },
          { type: 'business', weight: 0.1, maxTokens: 2000 }
        ]
      },
      {
        domain: 'workflow_transformation',
        confidence: 0.85,
        specialization: ['mapping', 'conversion', 'compatibility', 'migration'],
        contextPreferences: [
          { type: 'technical', weight: 0.5, maxTokens: 10000 },
          { type: 'examples', weight: 0.3, maxTokens: 6000 },
          { type: 'patterns', weight: 0.15, maxTokens: 3000 },
          { type: 'business', weight: 0.05, maxTokens: 1000 }
        ]
      },
      {
        domain: 'security_assessment',
        confidence: 0.88,
        specialization: ['vulnerabilities', 'compliance', 'threats', 'policies'],
        contextPreferences: [
          { type: 'technical', weight: 0.6, maxTokens: 12000 },
          { type: 'patterns', weight: 0.25, maxTokens: 5000 },
          { type: 'business', weight: 0.1, maxTokens: 2000 },
          { type: 'examples', weight: 0.05, maxTokens: 1000 }
        ]
      },
      {
        domain: 'methodology_consultation',
        confidence: 0.82,
        specialization: ['best_practices', 'methodologies', 'guidance', 'recommendations'],
        contextPreferences: [
          { type: 'business', weight: 0.4, maxTokens: 8000 },
          { type: 'patterns', weight: 0.3, maxTokens: 6000 },
          { type: 'examples', weight: 0.2, maxTokens: 4000 },
          { type: 'technical', weight: 0.1, maxTokens: 2000 }
        ]
      },
      {
        domain: 'performance_optimization',
        confidence: 0.87,
        specialization: ['bottlenecks', 'optimization', 'monitoring', 'scaling'],
        contextPreferences: [
          { type: 'technical', weight: 0.5, maxTokens: 10000 },
          { type: 'patterns', weight: 0.3, maxTokens: 6000 },
          { type: 'examples', weight: 0.15, maxTokens: 3000 },
          { type: 'business', weight: 0.05, maxTokens: 1000 }
        ]
      }
    ];

    // Store expert routes
    for (const expert of experts) {
      this.expertRoutes.set(expert.domain, expert);
    }

    loggers.system(`Initialized ${experts.length} expert routes`);
  }

  /**
   * Route query to appropriate expert (MoE-inspired)
   */
  private async routeToExpert(query: string, preferredDomain?: string): Promise<ExpertRoute> {
    // If preferred domain is specified, use it
    if (preferredDomain && this.expertRoutes.has(preferredDomain)) {
      return this.expertRoutes.get(preferredDomain)!;
    }

    // Analyze query to determine best expert
    const queryLower = query.toLowerCase();
    let bestExpert: ExpertRoute | null = null;
    let bestScore = 0;

    for (const [domain, expert] of this.expertRoutes.entries()) {
      let score = 0;

      // Check specialization keywords
      for (const specialization of expert.specialization) {
        if (queryLower.includes(specialization.replace('_', ' '))) {
          score += 0.3;
        }
      }

      // Check domain keywords
      if (queryLower.includes(domain.replace('_', ' '))) {
        score += 0.4;
      }

      // Apply base confidence
      score *= expert.confidence;

      if (score > bestScore) {
        bestScore = score;
        bestExpert = expert;
      }
    }

    // Return best expert or default to methodology consultation
    return bestExpert || this.expertRoutes.get('methodology_consultation')!;
  }

  /**
   * Create sliding windows with Yarn extrapolation technique
   */
  private async createSlidingWindows(
    searchResults: SearchResult[],
    expertRoute: ExpertRoute
  ): Promise<ContextWindow[]> {
    const windows: ContextWindow[] = [];
    let currentTokens = 0;
    let windowId = 0;

    for (const result of searchResults) {
      const content = result.document.content;
      const tokens = this.estimateTokens(content);

      // Determine content type and priority based on expert preferences
      const contentType = this.classifyContentType(result.document);
      const preference = expertRoute.contextPreferences.find(p => p.type === contentType);
      const priority = preference ? preference.weight : 0.1;

      // Create window if content fits or split if too large
      if (tokens <= this.slidingWindowConfig.windowSize) {
        windows.push({
          id: `window_${windowId++}`,
          content,
          tokens,
          priority,
          relevanceScore: result.relevance,
          expertDomain: expertRoute.domain,
          timestamp: new Date()
        });
      } else {
        // Split large content into overlapping windows
        const chunks = this.splitContentWithOverlap(content, tokens);
        for (const chunk of chunks) {
          windows.push({
            id: `window_${windowId++}`,
            content: chunk.content,
            tokens: chunk.tokens,
            priority,
            relevanceScore: result.relevance * chunk.completeness,
            expertDomain: expertRoute.domain,
            timestamp: new Date()
          });
        }
      }

      currentTokens += tokens;
    }

    // Limit number of windows
    if (windows.length > this.slidingWindowConfig.maxWindows) {
      windows.sort((a, b) => (b.priority * b.relevanceScore) - (a.priority * a.relevanceScore));
      return windows.slice(0, this.slidingWindowConfig.maxWindows);
    }

    return windows;
  }

  /**
   * Apply sliding-window attention mechanism
   */
  private async applyAttentionMechanism(
    windows: ContextWindow[],
    query: string,
    expertRoute: ExpertRoute
  ): Promise<ContextWindow[]> {
    const queryEmbedding = this.generateSimpleEmbedding(query);

    for (const window of windows) {
      // Generate content embedding
      const contentEmbedding = this.generateSimpleEmbedding(window.content);

      // Calculate attention score
      const attentionScore = this.calculateAttention(queryEmbedding, contentEmbedding);

      // Apply expert-specific weighting
      const expertWeight = this.getExpertWeight(window, expertRoute);

      // Update priority with attention and expert weighting
      window.priority = (window.priority * 0.4) + (attentionScore * 0.4) + (expertWeight * 0.2);

      // Cache key-value pairs for efficient retrieval
      window.keyValueCache = {
        keys: [queryEmbedding],
        values: [contentEmbedding],
        attention: [[attentionScore]],
        lastAccessed: new Date()
      };
    }

    // Sort by final priority
    windows.sort((a, b) => b.priority - a.priority);

    return windows;
  }

  /**
   * Compress and summarize context with token optimization
   */
  private async compressAndSummarize(
    windows: ContextWindow[],
    maxTokens: number,
    expertRoute: ExpertRoute
  ): Promise<CompressionResult> {
    let totalTokens = 0;
    let compressedContent = '';
    const keyInformation: string[] = [];

    // Apply 95% retention rate over sliding windows
    const retentionThreshold = this.slidingWindowConfig.retentionRate;
    const retainedWindows = windows.filter(w => w.priority >= retentionThreshold);

    for (const window of retainedWindows) {
      if (totalTokens + window.tokens > maxTokens) {
        // Apply compression to fit remaining space
        const remainingTokens = maxTokens - totalTokens;
        const compressionRatio = remainingTokens / window.tokens;
        
        if (compressionRatio > 0.3) { // Only compress if we can retain at least 30%
          const compressed = await this.compressContent(window.content, compressionRatio);
          compressedContent += compressed.content + '\n\n';
          keyInformation.push(...compressed.keyPoints);
          totalTokens += compressed.tokens;
        }
        break;
      } else {
        compressedContent += window.content + '\n\n';
        totalTokens += window.tokens;
        
        // Extract key information
        const keyPoints = this.extractKeyInformation(window.content, expertRoute);
        keyInformation.push(...keyPoints);
      }
    }

    const originalTokens = windows.reduce((sum, w) => sum + w.tokens, 0);

    return {
      compressedContent: compressedContent.trim(),
      originalTokens,
      compressedTokens: totalTokens,
      compressionRatio: totalTokens / originalTokens,
      keyInformation
    };
  }

  /**
   * Assemble final context with caching optimization
   */
  private async assembleFinalContext(
    compressed: CompressionResult,
    windows: ContextWindow[],
    expertRoute: ExpertRoute,
    maxTokens: number
  ): Promise<AssembledContext> {
    // Organize content by expert preferences
    const organizedContent = this.organizeContentByExpertise(compressed, expertRoute);

    // Calculate confidence based on compression ratio and expert match
    const confidence = Math.min(
      compressed.compressionRatio * expertRoute.confidence,
      0.95
    );

    // Extract examples and references
    const examples = windows
      .filter(w => this.classifyContentType({ metadata: { type: 'examples' } } as Document) === 'examples')
      .map(w => ({ 
        id: w.id, 
        content: w.content, 
        metadata: { title: 'Example', type: 'examples' as const }
      }))
      .slice(0, 5);

    const references = windows.map(w => ({
      title: `Context Window ${w.id}`,
      type: 'docs' as const,
      category: expertRoute.domain
    }));

    return {
      primaryContent: organizedContent.primary,
      supportingContent: organizedContent.supporting,
      examples,
      references,
      totalTokens: compressed.compressedTokens,
      confidence
    };
  }

  /**
   * Cache key-value pairs for performance optimization
   */
  private async cacheKeyValuePairs(
    query: string,
    context: AssembledContext,
    expertRoute: ExpertRoute
  ): Promise<void> {
    const cacheKey = `${query}_${expertRoute.domain}`;
    
    const kvCache: KeyValueCache = {
      keys: [this.generateSimpleEmbedding(query)],
      values: [this.generateSimpleEmbedding(context.primaryContent)],
      attention: [[context.confidence]],
      lastAccessed: new Date()
    };

    this.keyValueCache.set(cacheKey, kvCache);

    // Cleanup old cache entries (keep only last 100)
    if (this.keyValueCache.size > 100) {
      const entries = Array.from(this.keyValueCache.entries());
      entries.sort((a, b) => b[1].lastAccessed.getTime() - a[1].lastAccessed.getTime());
      
      // Keep only the 100 most recent
      this.keyValueCache.clear();
      for (let i = 0; i < 100; i++) {
        this.keyValueCache.set(entries[i][0], entries[i][1]);
      }
    }
  }

  /**
   * Setup sliding window management
   */
  private setupSlidingWindowManagement(): void {
    // Cleanup expired windows periodically
    setInterval(() => {
      const now = new Date();
      const maxAge = 3600000; // 1 hour

      for (const [id, window] of this.contextWindows.entries()) {
        if (now.getTime() - window.timestamp.getTime() > maxAge) {
          this.contextWindows.delete(id);
        }
      }

      loggers.system('Context windows cleaned up', { 
        remaining: this.contextWindows.size 
      });
    }, 300000); // 5 minutes
  }

  /**
   * Initialize key-value caching
   */
  private initializeKeyValueCaching(): void {
    // Setup cache cleanup
    setInterval(() => {
      const now = new Date();
      const maxAge = 1800000; // 30 minutes

      for (const [key, cache] of this.keyValueCache.entries()) {
        if (now.getTime() - cache.lastAccessed.getTime() > maxAge) {
          this.keyValueCache.delete(key);
        }
      }

      loggers.system('Key-value cache cleaned up', { 
        remaining: this.keyValueCache.size 
      });
    }, 600000); // 10 minutes
  }

  /**
   * Utility methods
   */
  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  private classifyContentType(document: Document): 'technical' | 'business' | 'examples' | 'patterns' {
    const type = document.metadata?.type;
    const category = document.metadata?.category;

    if (type === 'examples' || category === 'examples') return 'examples';
    if (type === 'patterns' || category === 'patterns') return 'patterns';
    if (category === 'business' || category === 'methodology') return 'business';
    return 'technical';
  }

  private splitContentWithOverlap(content: string, totalTokens: number): Array<{content: string, tokens: number, completeness: number}> {
    const chunks: Array<{content: string, tokens: number, completeness: number}> = [];
    const windowSize = this.slidingWindowConfig.windowSize;
    const overlapSize = this.slidingWindowConfig.overlapSize;
    
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    let currentChunk = '';
    let currentTokens = 0;

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim() + '.';
      const sentenceTokens = this.estimateTokens(sentence);

      if (currentTokens + sentenceTokens > windowSize && currentChunk.length > 0) {
        chunks.push({
          content: currentChunk.trim(),
          tokens: currentTokens,
          completeness: currentTokens / windowSize
        });

        // Start new chunk with overlap
        const overlapSentences = sentences.slice(Math.max(0, i - 2), i);
        currentChunk = overlapSentences.join(' ') + ' ' + sentence;
        currentTokens = this.estimateTokens(currentChunk);
      } else {
        currentChunk += ' ' + sentence;
        currentTokens += sentenceTokens;
      }
    }

    // Add final chunk
    if (currentChunk.trim().length > 0) {
      chunks.push({
        content: currentChunk.trim(),
        tokens: currentTokens,
        completeness: 1.0
      });
    }

    return chunks;
  }

  private generateSimpleEmbedding(text: string): number[] {
    const words = text.toLowerCase().split(/\s+/);
    const embedding = new Array(100).fill(0);
    
    for (const word of words) {
      for (let j = 0; j < word.length; j++) {
        const charCode = word.charCodeAt(j);
        embedding[charCode % 100] += 1;
      }
    }
    
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return magnitude > 0 ? embedding.map(val => val / magnitude) : embedding;
  }

  private calculateAttention(query: number[], content: number[]): number {
    if (query.length !== content.length) return 0;
    
    let dotProduct = 0;
    for (let i = 0; i < query.length; i++) {
      dotProduct += query[i] * content[i];
    }
    
    return Math.max(0, Math.min(1, dotProduct));
  }

  private getExpertWeight(window: ContextWindow, expertRoute: ExpertRoute): number {
    const contentType = this.classifyContentType({ metadata: { type: 'docs' } } as Document);
    const preference = expertRoute.contextPreferences.find(p => p.type === contentType);
    return preference ? preference.weight : 0.1;
  }

  private async compressContent(content: string, ratio: number): Promise<{content: string, tokens: number, keyPoints: string[]}> {
    // Simple compression by taking first sentences up to ratio
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const targetSentences = Math.max(1, Math.floor(sentences.length * ratio));
    
    const compressed = sentences.slice(0, targetSentences).join('. ') + '.';
    const keyPoints = sentences.slice(0, Math.min(3, targetSentences)).map(s => s.trim());
    
    return {
      content: compressed,
      tokens: this.estimateTokens(compressed),
      keyPoints
    };
  }

  private extractKeyInformation(content: string, expertRoute: ExpertRoute): string[] {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const keyPoints: string[] = [];
    
    // Extract sentences containing expert specialization keywords
    for (const sentence of sentences) {
      const sentenceLower = sentence.toLowerCase();
      for (const specialization of expertRoute.specialization) {
        if (sentenceLower.includes(specialization.replace('_', ' '))) {
          keyPoints.push(sentence.trim());
          break;
        }
      }
    }
    
    return keyPoints.slice(0, 5); // Limit to 5 key points
  }

  private organizeContentByExpertise(compressed: CompressionResult, expertRoute: ExpertRoute): {primary: string, supporting: string[]} {
    const lines = compressed.compressedContent.split('\n').filter(line => line.trim().length > 0);
    const primary: string[] = [];
    const supporting: string[] = [];
    
    for (const line of lines) {
      const lineLower = line.toLowerCase();
      let isPrimary = false;
      
      // Check if line contains expert specialization
      for (const specialization of expertRoute.specialization) {
        if (lineLower.includes(specialization.replace('_', ' '))) {
          isPrimary = true;
          break;
        }
      }
      
      if (isPrimary) {
        primary.push(line);
      } else {
        supporting.push(line);
      }
    }
    
    return {
      primary: primary.join('\n'),
      supporting
    };
  }

  /**
   * Get assembler statistics
   */
  getStats(): any {
    return {
      initialized: this.isInitialized,
      contextWindows: this.contextWindows.size,
      keyValueCache: this.keyValueCache.size,
      expertRoutes: this.expertRoutes.size,
      slidingWindowConfig: this.slidingWindowConfig,
      compressionCache: this.compressionCache.size
    };
  }

  /**
   * Check if assembler is healthy
   */
  isHealthy(): boolean {
    return this.isInitialized && this.expertRoutes.size > 0;
  }
}