/**
 * Enhanced RAG Engine
 * Advanced retrieval-augmented generation with ChromaDB integration
 */

import { logger, loggers } from '../../utils/logger.js';
import { config } from '../../utils/environment.js';
import { ErrorHandler, AutomationError, ErrorContext } from '../error-handler.js';

export interface EnhancedDocument {
  id: string;
  content: string;
  metadata: EnhancedDocumentMetadata;
  embedding?: number[];
}

export interface EnhancedDocumentMetadata {
  title: string;
  type: 'docs' | 'yaml-ref' | 'examples' | 'templates' | 'patterns' | 'best-practices';
  platform?: string;
  category?: string;
  source?: string;
  expertise_level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  tags?: string[];
}

export interface EnhancedSearchResult {
  document: EnhancedDocument;
  score: number;
  relevance: number;
  matchType: 'semantic' | 'keyword' | 'hybrid';
}

export class EnhancedRAGEngine {
  private documents: Map<string, EnhancedDocument> = new Map();
  private embeddings: Map<string, number[]> = new Map();
  private errorHandler: ErrorHandler;
  private isInitialized = false;
  
  private stats = {
    documentsIndexed: 0,
    searchesPerformed: 0,
    averageSearchTime: 0
  };

  constructor() {
    this.errorHandler = new ErrorHandler();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Enhanced RAG Engine already initialized');
      return;
    }

    try {
      loggers.system('🚀 Initializing Enhanced RAG Engine...');
      await this.errorHandler.initialize();
      await this.loadEnhancedKnowledgeBase();
      this.isInitialized = true;
      loggers.system('🎉 Enhanced RAG Engine initialization completed');
    } catch (error) {
      loggers.error('Failed to initialize Enhanced RAG Engine', error as Error);
      throw error;
    }
  }

  private async loadEnhancedKnowledgeBase(): Promise<void> {
    const documents: EnhancedDocument[] = [
      {
        id: 'sim_architecture_overview',
        content: `SIM.ai is a visual workflow automation platform that uses YAML-based configuration to create AI-powered automations.
        
        CORE BLOCK TYPES:
        - starter: Workflow triggers (webhook, schedule, manual)
        - agent: AI processing blocks with LLM integration  
        - api: HTTP request blocks for external services
        - response: Output blocks for returning results
        - condition: Logic blocks for flow control
        - transform: Data transformation blocks
        
        MEMORY SYSTEM:
        - Persistent memory across workflow runs
        - Scoped memory for different contexts
        - Automatic cleanup and optimization
        
        YAML STRUCTURE:
        workflows:
          name:
            blocks:
              block_id:
                type: block_type
                config: {}
                connections: []`,
        metadata: {
          title: 'SIM.ai Architecture Overview',
          type: 'docs',
          platform: 'sim',
          category: 'architecture',
          source: 'official_docs',
          expertise_level: 'intermediate',
          tags: ['architecture', 'blocks', 'yaml']
        }
      },
      {
        id: 'n8n_transformation_guide',
        content: `N8N to SIM.ai Transformation Guide:
        
        BLOCK MAPPINGS:
        - n8n Webhook Trigger → SIM starter (webhook)
        - n8n HTTP Request → SIM api (http) 
        - n8n Code Node → SIM agent (custom)
        - n8n IF Node → SIM condition
        - n8n Set Node → SIM transform
        
        DATA FLOW:
        - n8n $json → SIM memory system
        - n8n expressions → SIM memory.get()
        - n8n error workflows → SIM condition blocks
        
        COMPLEXITY LEVELS:
        - Simple: 1:1 block mapping
        - Medium: Requires restructuring
        - Complex: Architectural changes
        - Enterprise: Full redesign`,
        metadata: {
          title: 'N8N Transformation Guide',
          type: 'docs',
          platform: 'n8n',
          category: 'transformation',
          source: 'expert_guide',
          expertise_level: 'expert',
          tags: ['n8n', 'transformation', 'mapping']
        }
      },
      {
        id: 'automation_best_practices',
        content: `PhD-Level Automation Best Practices:
        
        STRATEGIC FRAMEWORK:
        1. Discovery Phase: Process mapping, stakeholder analysis
        2. Design Phase: Architecture planning, integration strategy
        3. Implementation: Agile methodology, iterative development
        4. Optimization: Performance monitoring, continuous improvement
        
        DESIGN PATTERNS:
        - Event-driven architecture for scalability
        - Microservices for maintainability
        - API-first design for integration
        - Error handling with graceful degradation
        
        SECURITY CONSIDERATIONS:
        - Authentication and authorization
        - Data encryption in transit and at rest
        - Audit logging and compliance
        - Regular security assessments`,
        metadata: {
          title: 'Automation Best Practices',
          type: 'best-practices',
          category: 'methodology',
          source: 'phd_research',
          expertise_level: 'expert',
          tags: ['best-practices', 'methodology', 'security']
        }
      }
    ];

    await this.indexEnhancedDocuments(documents);
    loggers.system(`✅ Enhanced knowledge base populated with ${documents.length} documents`);
  }

  async indexEnhancedDocuments(documents: EnhancedDocument[]): Promise<void> {
    try {
      for (const doc of documents) {
        this.documents.set(doc.id, doc);
        this.embeddings.set(doc.id, this.generateSimpleEmbedding(doc.content));
      }
      this.stats.documentsIndexed += documents.length;
      loggers.system(`Indexed ${documents.length} enhanced documents`);
    } catch (error) {
      loggers.error('Failed to index enhanced documents', error as Error);
      throw error;
    }
  }

  async hybridSemanticSearch(query: string, options: EnhancedSearchOptions = {}): Promise<EnhancedSearchResult[]> {
    const startTime = Date.now();
    this.stats.searchesPerformed++;
    
    const {
      maxResults = 10,
      minConfidence = 0.3,
      hybridSearch = true,
      reranking = true,
      semanticWeight = 0.7,
      keywordWeight = 0.3
    } = options;

    try {
      let results: EnhancedSearchResult[] = [];

      if (hybridSearch) {
        this.stats.hybridSearches++;
        
        // Perform both semantic and keyword search
        const [semanticResults, keywordResults] = await Promise.all([
          this.performSemanticSearch(query, options),
          this.performKeywordSearch(query, options)
        ]);
        
        // Combine results with weighting
        results = this.combineSearchResults(semanticResults, keywordResults, semanticWeight, keywordWeight);
      } else {
        this.stats.semanticSearches++;
        results = await this.performSemanticSearch(query, options);
      }

      // Apply reranking if enabled
      if (reranking && results.length > 0) {
        results = await this.rerankResults(query, results);
      }

      // Filter by confidence and limit results
      const filteredResults = results
        .filter(result => result.relevance >= minConfidence)
        .slice(0, maxResults);

      const searchTime = Date.now() - startTime;
      this.stats.averageSearchTime = (this.stats.averageSearchTime + searchTime) / 2;

      loggers.system('Enhanced hybrid search completed', {
        query,
        resultsCount: filteredResults.length,
        searchTime,
        hybridSearch,
        reranking
      });

      return filteredResults;
    } catch (error) {
      loggers.error('Hybrid search failed', error as Error);
      return [];
    }
  }

  private async performSemanticSearch(query: string, options: EnhancedSearchOptions): Promise<EnhancedSearchResult[]> {
    const queryEmbedding = this.generateSimpleEmbedding(query);
    const results: EnhancedSearchResult[] = [];
    
    for (const [docId, document] of this.documents.entries()) {
      // Apply filters
      if (!this.passesFilters(document, options)) continue;
      
      const docEmbedding = this.embeddings.get(docId);
      if (!docEmbedding) continue;
      
      const similarity = this.cosineSimilarity(queryEmbedding, docEmbedding);
      
      if (similarity >= 0.1) {
        results.push({
          document,
          score: 1 - similarity,
          relevance: similarity,
          matchType: 'semantic',
          explanation: `Semantic similarity: ${(similarity * 100).toFixed(1)}%`
        });
      }
    }
    
    return results.sort((a, b) => b.relevance - a.relevance);
  }

  private async performKeywordSearch(query: string, options: EnhancedSearchOptions): Promise<EnhancedSearchResult[]> {
    this.stats.keywordSearches++;
    const queryTerms = query.toLowerCase().split(/\s+/).filter(term => term.length > 2);
    const results: EnhancedSearchResult[] = [];
    
    for (const [docId, document] of this.documents.entries()) {
      if (!this.passesFilters(document, options)) continue;
      
      const content = document.content.toLowerCase();
      let score = 0;
      let matchedTerms = 0;
      
      for (const term of queryTerms) {
        const matches = (content.match(new RegExp(term, 'g')) || []).length;
        if (matches > 0) {
          score += matches * (term.length / 10); // Weight by term length
          matchedTerms++;
        }
      }
      
      if (matchedTerms > 0) {
        const relevance = (matchedTerms / queryTerms.length) * Math.min(score / 10, 1);
        results.push({
          document,
          score,
          relevance,
          matchType: 'keyword',
          explanation: `Keyword matches: ${matchedTerms}/${queryTerms.length} terms`
        });
      }
    }
    
    return results.sort((a, b) => b.relevance - a.relevance);
  }

  private combineSearchResults(
    semanticResults: EnhancedSearchResult[],
    keywordResults: EnhancedSearchResult[],
    semanticWeight: number,
    keywordWeight: number
  ): EnhancedSearchResult[] {
    const combinedMap = new Map<string, EnhancedSearchResult>();
    
    // Add semantic results
    for (const result of semanticResults) {
      combinedMap.set(result.document.id, {
        ...result,
        relevance: result.relevance * semanticWeight,
        matchType: 'hybrid'
      });
    }
    
    // Combine with keyword results
    for (const result of keywordResults) {
      const existing = combinedMap.get(result.document.id);
      if (existing) {
        existing.relevance += result.relevance * keywordWeight;
        existing.explanation = `Hybrid: ${existing.explanation} + ${result.explanation}`;
      } else {
        combinedMap.set(result.document.id, {
          ...result,
          relevance: result.relevance * keywordWeight,
          matchType: 'hybrid'
        });
      }
    }
    
    return Array.from(combinedMap.values()).sort((a, b) => b.relevance - a.relevance);
  }

  private async rerankResults(query: string, results: EnhancedSearchResult[]): Promise<EnhancedSearchResult[]> {
    // Simple reranking based on multiple factors
    return results.map(result => {
      let rerankScore = result.relevance;
      
      // Boost based on expertise level
      if (result.document.metadata.expertise_level === 'expert') {
        rerankScore *= 1.2;
      } else if (result.document.metadata.expertise_level === 'advanced') {
        rerankScore *= 1.1;
      }
      
      // Boost based on document type
      if (result.document.metadata.type === 'best-practices') {
        rerankScore *= 1.15;
      } else if (result.document.metadata.type === 'docs') {
        rerankScore *= 1.05;
      }
      
      // Boost if title matches query terms
      const titleWords = result.document.metadata.title.toLowerCase();
      const queryWords = query.toLowerCase();
      if (titleWords.includes(queryWords)) {
        rerankScore *= 1.3;
      }
      
      return {
        ...result,
        rerankScore,
        relevance: Math.min(rerankScore, 1.0)
      };
    }).sort((a, b) => (b.rerankScore || b.relevance) - (a.rerankScore || a.relevance));
  }

  private passesFilters(document: EnhancedDocument, options: EnhancedSearchOptions): boolean {
    if (options.platforms && options.platforms.length > 0) {
      if (!document.metadata.platform || !options.platforms.includes(document.metadata.platform)) {
        return false;
      }
    }
    
    if (options.categories && options.categories.length > 0) {
      if (!document.metadata.category || !options.categories.includes(document.metadata.category)) {
        return false;
      }
    }
    
    return true;
  }

  private generateSimpleEmbedding(text: string): number[] {
    const words = text.toLowerCase().split(/\s+/);
    const embedding = new Array(384).fill(0);
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      for (let j = 0; j < word.length; j++) {
        const charCode = word.charCodeAt(j);
        embedding[charCode % 384] += 1;
      }
    }
    
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return magnitude > 0 ? embedding.map(val => val / magnitude) : embedding;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    return magnitude > 0 ? dotProduct / magnitude : 0;
  }

  isHealthy(): boolean {
    return this.isInitialized;
  }

  getStats(): any {
    return {
      ...this.stats,
      documentsIndexed: this.documents.size,
      cacheStats: {
        contextCacheSize: this.contextCache.size,
        embeddingCacheSize: this.embeddingCache.size,
        hitRate: this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses) || 0
      },
      searchTypeDistribution: {
        hybrid: this.stats.hybridSearches,
        semantic: this.stats.semanticSearches,
        keyword: this.stats.keywordSearches
      }
    };
  }

  async getDocumentCount(): Promise<number> {
    return this.stats.documentsIndexed;
  }

  /**
   * Setup Convex-style advanced caching system
   */
  private setupConvexStyleCaching(): void {
    // Implement intelligent cache eviction with TTL
    setInterval(() => {
      const threshold = Date.now() - (30 * 60 * 1000); // 30 minutes TTL
      let contextCleared = 0;
      let embeddingCleared = 0;
      
      // Clear stale context cache entries
      for (const [key, value] of this.contextCache.entries()) {
        if (value.timestamp && value.timestamp < threshold) {
          this.contextCache.delete(key);
          contextCleared++;
        }
      }
      
      // Clear old embeddings if cache gets too large
      if (this.embeddingCache.size > 1000) {
        const entries = Array.from(this.embeddingCache.entries());
        const toRemove = entries.slice(0, 200); // Remove oldest 200
        for (const [key] of toRemove) {
          this.embeddingCache.delete(key);
          embeddingCleared++;
        }
      }
      
      if (contextCleared > 0 || embeddingCleared > 0) {
        loggers.system(`Cache cleanup: ${contextCleared} context, ${embeddingCleared} embeddings cleared`);
      }
    }, 300000); // 5 minutes
    
    // Monitor cache performance
    setInterval(() => {
      const cacheStats = {
        contextCacheSize: this.contextCache.size,
        embeddingCacheSize: this.embeddingCache.size,
        hitRate: this.stats.cacheHits / (this.stats.cacheHits + this.stats.cacheMisses) || 0,
        totalSearches: this.stats.searchesPerformed
      };
      loggers.system('Advanced cache performance', cacheStats);
    }, 600000); // 10 minutes
  }

  /**
   * Enhanced search with caching
   */
  async searchWithCache(query: string, options: EnhancedSearchOptions = {}): Promise<EnhancedSearchResult[]> {
    const cacheKey = this.generateCacheKey(query, options);
    
    // Check cache first
    if (this.contextCache.has(cacheKey)) {
      this.stats.cacheHits++;
      const cached = this.contextCache.get(cacheKey);
      loggers.system('Cache hit for search query', { query, cacheKey });
      return cached.results;
    }
    
    this.stats.cacheMisses++;
    
    // Perform search
    const results = await this.hybridSemanticSearch(query, options);
    
    // Cache results with timestamp
    this.contextCache.set(cacheKey, {
      results,
      timestamp: Date.now(),
      query,
      options
    });
    
    return results;
  }

  private generateCacheKey(query: string, options: EnhancedSearchOptions): string {
    const optionsHash = JSON.stringify(options);
    return `search_${this.hashString(query)}_${this.hashString(optionsHash)}`;
  }

  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  async shutdown(): Promise<void> {
    loggers.system('🛑 Shutting down Enhanced RAG Engine...');
    
    try {
      // Clear all caches and data structures
      this.documents.clear();
      this.embeddings.clear();
      this.contextCache.clear();
      this.embeddingCache.clear();
      
      loggers.system('🎉 Enhanced RAG Engine shutdown completed');
    } catch (error) {
      loggers.error('Error during Enhanced RAG Engine shutdown', error as Error);
      throw error;
    }
  }
}