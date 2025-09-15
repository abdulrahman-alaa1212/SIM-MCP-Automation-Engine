/**
 * Advanced Context Manager
 * Qwen3-Coder inspired context management with YaRN-style compression
 */

import { logger, loggers } from '../../utils/logger.js';
import { ErrorHandler, AutomationError, ErrorContext } from '../error-handler.js';

export interface ContextWindow {
  id: string;
  content: string;
  tokens: number;
  priority: number;
  timestamp: Date;
  type: 'conversation' | 'knowledge' | 'workflow' | 'metadata';
  compression: number; // 0-1, higher = more compressed
}

export interface CompressionResult {
  originalTokens: number;
  compressedTokens: number;
  compressionRatio: number;
  qualityScore: number;
  method: 'yarn' | 'sliding_window' | 'semantic' | 'hierarchical';
}

export interface ContextState {
  totalTokens: number;
  windowCount: number;
  compressionRatio: number;
  qualityScore: number;
  lastUpdate: Date;
}

export interface ContextOptimization {
  strategy: 'aggressive' | 'balanced' | 'conservative';
  targetTokens: number;
  preserveRecent: boolean;
  prioritizeTypes: string[];
  qualityThreshold: number;
}

export class ContextManager {
  private contextWindows: Map<string, ContextWindow> = new Map();
  private maxTokens: number;
  private errorHandler: ErrorHandler;
  private isInitialized = false;
  
  // YaRN-style configuration
  private yarnConfig = {
    baseFrequency: 10000,
    scaleFactor: 1.0,
    extrapolationMethod: 'linear',
    attentionFactor: 0.1
  };

  // Sliding window configuration
  private slidingWindowConfig = {
    windowSize: 4000,
    overlapSize: 400,
    maxWindows: 10
  };

  // Statistics
  private stats = {
    totalCompressions: 0,
    averageCompressionRatio: 0,
    averageQualityScore: 0,
    cacheHits: 0,
    cacheMisses: 0,
    yarnCompressions: 0,
    slidingWindowCompressions: 0
  };

  constructor(maxTokens: number = 256000) {
    this.maxTokens = maxTokens;
    this.errorHandler = new ErrorHandler();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      logger.warn('Context Manager already initialized');
      return;
    }

    try {
      loggers.system('🚀 Initializing Advanced Context Manager...');

      await this.errorHandler.initialize();
      
      // Initialize compression algorithms
      this.initializeCompressionMethods();
      
      // Setup periodic cleanup
      this.setupPeriodicCleanup();
      
      this.isInitialized = true;
      loggers.system('🎉 Advanced Context Manager initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize Context Manager', error as Error);
      throw error;
    }
  }

  private initializeCompressionMethods(): void {
    loggers.system('Compression methods initialized', {
      yarnConfig: this.yarnConfig,
      slidingWindowConfig: this.slidingWindowConfig,
      maxTokens: this.maxTokens
    });
  }

  /**
   * Add context with automatic compression if needed
   */
  async addContext(
    content: string, 
    type: ContextWindow['type'] = 'conversation',
    priority: number = 1.0
  ): Promise<string> {
    const context: ErrorContext = {
      operation: 'add_context',
      component: 'context_manager',
      metadata: { contentLength: content.length, type, priority }
    };

    try {
      const tokens = this.estimateTokens(content);
      const windowId = this.generateWindowId();

      const contextWindow: ContextWindow = {
        id: windowId,
        content,
        tokens,
        priority,
        timestamp: new Date(),
        type,
        compression: 0
      };

      // Check if compression is needed
      const currentTotalTokens = this.getCurrentTotalTokens();
      if (currentTotalTokens + tokens > this.maxTokens) {
        await this.optimizeContext({ 
          strategy: 'balanced',
          targetTokens: this.maxTokens * 0.8, // Leave 20% buffer
          preserveRecent: true,
          prioritizeTypes: ['workflow', 'conversation'],
          qualityThreshold: 0.7
        });
      }

      this.contextWindows.set(windowId, contextWindow);

      loggers.system('Context added', {
        windowId,
        tokens,
        type,
        totalWindows: this.contextWindows.size,
        totalTokens: this.getCurrentTotalTokens()
      });

      return windowId;

    } catch (error) {
      await this.errorHandler.handleError(error as Error, context);
      throw error;
    }
  }

  /**
   * YaRN-style context compression
   */
  async compressWithYaRN(content: string): Promise<CompressionResult> {
    const startTime = Date.now();
    this.stats.yarnCompressions++;

    try {
      const originalTokens = this.estimateTokens(content);
      
      // YaRN extrapolation algorithm simulation
      const compressed = await this.applyYaRNCompression(content);
      const compressedTokens = this.estimateTokens(compressed);
      
      const compressionRatio = compressedTokens / originalTokens;
      const qualityScore = this.assessCompressionQuality(content, compressed);

      const result: CompressionResult = {
        originalTokens,
        compressedTokens,
        compressionRatio,
        qualityScore,
        method: 'yarn'
      };

      this.updateCompressionStats(result);

      loggers.system('YaRN compression completed', {
        ...result,
        processingTime: Date.now() - startTime
      });

      return result;

    } catch (error) {
      loggers.error('YaRN compression failed', error as Error);
      throw error;
    }
  }

  /**
   * Apply YaRN-style compression algorithm
   */
  private async applyYaRNCompression(content: string): Promise<string> {
    // Split content into segments
    const segments = this.segmentContent(content);
    const compressedSegments: string[] = [];

    for (const segment of segments) {
      // Apply frequency-based scaling
      const scaledSegment = this.applyFrequencyScaling(segment);
      
      // Apply attention-based filtering
      const filteredSegment = this.applyAttentionFiltering(scaledSegment);
      
      compressedSegments.push(filteredSegment);
    }

    // Reconstruct with maintained coherence
    return this.reconstructContent(compressedSegments);
  }

  private segmentContent(content: string): string[] {
    // Intelligent segmentation by sentences and semantic boundaries
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const segments: string[] = [];
    let currentSegment = '';

    for (const sentence of sentences) {
      if (currentSegment.length + sentence.length > 200) {
        if (currentSegment.trim()) {
          segments.push(currentSegment.trim());
        }
        currentSegment = sentence;
      } else {
        currentSegment += sentence + '.';
      }
    }

    if (currentSegment.trim()) {
      segments.push(currentSegment.trim());
    }

    return segments;
  }

  private applyFrequencyScaling(segment: string): string {
    // Simulate YaRN frequency scaling
    const words = segment.split(/\s+/);
    const scaledWords = words.filter((word, index) => {
      const frequency = this.yarnConfig.baseFrequency * this.yarnConfig.scaleFactor;
      const position = index / words.length;
      const scalingFactor = 1 + (position * this.yarnConfig.attentionFactor);
      
      return Math.random() * frequency * scalingFactor > frequency * 0.3;
    });

    return scaledWords.join(' ');
  }

  private applyAttentionFiltering(segment: string): string {
    // Keep important information based on attention patterns
    const importantKeywords = [
      'workflow', 'automation', 'sim', 'n8n', 'api', 'agent', 'block',
      'trigger', 'response', 'error', 'configuration', 'yaml', 'json'
    ];

    const words = segment.split(/\s+/);
    const filteredWords = words.filter(word => {
      const isImportant = importantKeywords.some(keyword => 
        word.toLowerCase().includes(keyword.toLowerCase())
      );
      const isContentWord = word.length > 3;
      const randomKeep = Math.random() > 0.3;

      return isImportant || (isContentWord && randomKeep);
    });

    return filteredWords.join(' ');
  }

  private reconstructContent(segments: string[]): string {
    // Maintain coherence while combining compressed segments
    return segments
      .filter(segment => segment.trim().length > 0)
      .map((segment, index) => {
        if (index === 0) return segment;
        
        // Add transition words for coherence
        const transitions = ['Additionally,', 'Furthermore,', 'Moreover,', 'Also,'];
        const randomTransition = transitions[Math.floor(Math.random() * transitions.length)];
        
        return `${randomTransition} ${segment}`;
      })
      .join(' ');
  }

  /**
   * Sliding window compression
   */
  async compressWithSlidingWindow(content: string): Promise<CompressionResult> {
    this.stats.slidingWindowCompressions++;

    const originalTokens = this.estimateTokens(content);
    const windowSize = this.slidingWindowConfig.windowSize;
    const overlapSize = this.slidingWindowConfig.overlapSize;

    const windows = this.createSlidingWindows(content, windowSize, overlapSize);
    const compressedWindows = windows.slice(0, this.slidingWindowConfig.maxWindows);
    
    const compressed = compressedWindows
      .map(window => window.content)
      .join(' ');

    const compressedTokens = this.estimateTokens(compressed);
    const qualityScore = this.assessCompressionQuality(content, compressed);

    const result: CompressionResult = {
      originalTokens,
      compressedTokens,
      compressionRatio: compressedTokens / originalTokens,
      qualityScore,
      method: 'sliding_window'
    };

    this.updateCompressionStats(result);
    return result;
  }

  private createSlidingWindows(content: string, windowSize: number, overlapSize: number): Array<{content: string, tokens: number}> {
    const words = content.split(/\s+/);
    const windows: Array<{content: string, tokens: number}> = [];
    
    let start = 0;
    while (start < words.length) {
      const end = Math.min(start + windowSize, words.length);
      const windowContent = words.slice(start, end).join(' ');
      const tokens = Math.ceil(windowContent.length / 4);
      
      windows.push({ content: windowContent, tokens });
      
      if (end === words.length) break;
      start = end - overlapSize;
    }

    return windows;
  }

  /**
   * Optimize context based on strategy
   */
  async optimizeContext(optimization: ContextOptimization): Promise<void> {
    const context: ErrorContext = {
      operation: 'optimize_context',
      component: 'context_manager',
      metadata: { optimization }
    };

    try {
      loggers.system('Starting context optimization', optimization);

      const currentTokens = this.getCurrentTotalTokens();
      if (currentTokens <= optimization.targetTokens) {
        return; // No optimization needed
      }

      // Sort windows by priority and recency
      const sortedWindows = Array.from(this.contextWindows.values())
        .sort((a, b) => {
          if (optimization.preserveRecent) {
            const timeScore = (b.timestamp.getTime() - a.timestamp.getTime()) / 1000;
            return (b.priority + timeScore * 0.001) - (a.priority + timeScore * 0.001);
          }
          return b.priority - a.priority;
        });

      let targetReduction = currentTokens - optimization.targetTokens;
      let tokensRemoved = 0;

      for (const window of sortedWindows) {
        if (tokensRemoved >= targetReduction) break;

        // Apply compression based on strategy
        const compressionLevel = this.getCompressionLevel(optimization.strategy);
        
        if (window.compression < compressionLevel) {
          const compressionResult = await this.compressWindow(window, compressionLevel);
          tokensRemoved += window.tokens - compressionResult.compressedTokens;
          
          // Update window
          window.tokens = compressionResult.compressedTokens;
          window.compression = compressionLevel;
        } else if (window.type !== 'workflow' || !optimization.prioritizeTypes.includes(window.type)) {
          // Remove window entirely if it's not priority type
          this.contextWindows.delete(window.id);
          tokensRemoved += window.tokens;
        }
      }

      loggers.system('Context optimization completed', {
        tokensRemoved,
        newTotal: this.getCurrentTotalTokens(),
        windowsRemaining: this.contextWindows.size
      });

    } catch (error) {
      await this.errorHandler.handleError(error as Error, context);
      throw error;
    }
  }

  private getCompressionLevel(strategy: ContextOptimization['strategy']): number {
    switch (strategy) {
      case 'aggressive': return 0.8;
      case 'balanced': return 0.5;
      case 'conservative': return 0.2;
      default: return 0.5;
    }
  }

  private async compressWindow(window: ContextWindow, level: number): Promise<CompressionResult> {
    if (level > 0.6) {
      return await this.compressWithYaRN(window.content);
    } else {
      return await this.compressWithSlidingWindow(window.content);
    }
  }

  private assessCompressionQuality(original: string, compressed: string): number {
    // Simple quality assessment based on information retention
    const originalWords = new Set(original.toLowerCase().split(/\s+/));
    const compressedWords = new Set(compressed.toLowerCase().split(/\s+/));
    
    const intersection = new Set([...originalWords].filter(word => compressedWords.has(word)));
    const retention = intersection.size / originalWords.size;
    
    // Factor in compression ratio
    const compressionRatio = compressed.length / original.length;
    const balanceScore = 1 - Math.abs(0.7 - compressionRatio); // Target 70% compression
    
    return (retention * 0.7) + (balanceScore * 0.3);
  }

  private updateCompressionStats(result: CompressionResult): void {
    this.stats.totalCompressions++;
    this.stats.averageCompressionRatio = 
      (this.stats.averageCompressionRatio + result.compressionRatio) / 2;
    this.stats.averageQualityScore = 
      (this.stats.averageQualityScore + result.qualityScore) / 2;
  }

  private setupPeriodicCleanup(): void {
    setInterval(() => {
      this.cleanupOldWindows();
    }, 300000); // 5 minutes
  }

  private cleanupOldWindows(): void {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 hours
    let removedCount = 0;

    for (const [id, window] of this.contextWindows.entries()) {
      if (window.timestamp.getTime() < cutoffTime && window.priority < 0.5) {
        this.contextWindows.delete(id);
        removedCount++;
      }
    }

    if (removedCount > 0) {
      loggers.system(`Cleaned up ${removedCount} old context windows`);
    }
  }

  private getCurrentTotalTokens(): number {
    return Array.from(this.contextWindows.values())
      .reduce((total, window) => total + window.tokens, 0);
  }

  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4); // Rough estimation
  }

  private generateWindowId(): string {
    return `ctx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Public interface methods
  async updateMaxTokens(newMaxTokens: number): Promise<void> {
    this.maxTokens = newMaxTokens;
    loggers.system(`Context manager max tokens updated to ${newMaxTokens}`);
    
    // Optimize if current context exceeds new limit
    if (this.getCurrentTotalTokens() > newMaxTokens) {
      await this.optimizeContext({
        strategy: 'balanced',
        targetTokens: newMaxTokens * 0.9,
        preserveRecent: true,
        prioritizeTypes: ['workflow', 'conversation'],
        qualityThreshold: 0.7
      });
    }
  }

  getContextState(): ContextState {
    return {
      totalTokens: this.getCurrentTotalTokens(),
      windowCount: this.contextWindows.size,
      compressionRatio: this.stats.averageCompressionRatio,
      qualityScore: this.stats.averageQualityScore,
      lastUpdate: new Date()
    };
  }

  isHealthy(): boolean {
    return this.isInitialized && this.getCurrentTotalTokens() <= this.maxTokens;
  }

  getStats(): any {
    return {
      ...this.stats,
      contextState: this.getContextState(),
      maxTokens: this.maxTokens,
      yarnConfig: this.yarnConfig,
      slidingWindowConfig: this.slidingWindowConfig
    };
  }

  async shutdown(): Promise<void> {
    loggers.system('🛑 Shutting down Context Manager...');
    
    try {
      this.contextWindows.clear();
      loggers.system('🎉 Context Manager shutdown completed');
    } catch (error) {
      loggers.error('Error during Context Manager shutdown', error as Error);
      throw error;
    }
  }
}