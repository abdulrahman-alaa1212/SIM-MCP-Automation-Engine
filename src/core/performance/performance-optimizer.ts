/**
 * Performance Optimization System
 * Improves response times and memory usage for SIM-MCP automation engine
 */

export interface PerformanceOptimizer {
  cacheManager: CacheManager;
  connectionPool: ConnectionPool;
  resourceMonitor: ResourceMonitor;
  requestOptimizer: RequestOptimizer;
}

export interface CacheManager {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  invalidate(pattern: string): Promise<void>;
  getStats(): CacheStats;
}

export interface ConnectionPool {
  getConnection(service: string): Promise<Connection>;
  releaseConnection(connection: Connection): void;
  getPoolStats(): PoolStats;
}

export interface ResourceMonitor {
  getCurrentUsage(): ResourceUsage;
  startMonitoring(): void;
  getMetrics(): PerformanceMetrics;
}

export class EnhancedPerformanceOptimizer implements PerformanceOptimizer {
  public cacheManager: CacheManager;
  public connectionPool: ConnectionPool;
  public resourceMonitor: ResourceMonitor;
  public requestOptimizer: RequestOptimizer;

  constructor() {
    this.cacheManager = new InMemoryCacheManager();
    this.connectionPool = new HTTPConnectionPool();
    this.resourceMonitor = new SystemResourceMonitor();
    this.requestOptimizer = new SmartRequestOptimizer();
  }

  async initialize(): Promise<void> {
    this.resourceMonitor.startMonitoring();
    await this.connectionPool.initialize();
  }
}

export class InMemoryCacheManager implements CacheManager {
  private cache = new Map<string, CacheEntry>();
  private stats: CacheStats = { hits: 0, misses: 0, size: 0 };

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    
    if (!entry || this.isExpired(entry)) {
      this.stats.misses++;
      if (entry) this.cache.delete(key);
      return null;
    }

    this.stats.hits++;
    entry.lastAccessed = Date.now();
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttl = 300000): Promise<void> {
    const entry: CacheEntry = {
      value,
      expiresAt: Date.now() + ttl,
      lastAccessed: Date.now(),
      size: this.calculateSize(value)
    };

    this.cache.set(key, entry);
    this.stats.size = this.cache.size;
    this.cleanupExpired();
  }

  async invalidate(pattern: string): Promise<void> {
    const regex = new RegExp(pattern.replace('*', '.*'));
    const keysToDelete = Array.from(this.cache.keys()).filter(key => regex.test(key));
    
    keysToDelete.forEach(key => this.cache.delete(key));
    this.stats.size = this.cache.size;
  }

  getStats(): CacheStats {
    const hitRate = this.stats.hits + this.stats.misses > 0 
      ? this.stats.hits / (this.stats.hits + this.stats.misses) 
      : 0;

    return {
      ...this.stats,
      hitRate,
      memoryUsage: this.calculateTotalSize()
    };
  }

  private isExpired(entry: CacheEntry): boolean {
    return Date.now() > entry.expiresAt;
  }

  private calculateSize(value: any): number {
    return JSON.stringify(value).length * 2; // Rough estimate
  }

  private calculateTotalSize(): number {
    return Array.from(this.cache.values()).reduce((total, entry) => total + entry.size, 0);
  }

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
    this.stats.size = this.cache.size;
  }
}

export class HTTPConnectionPool implements ConnectionPool {
  private pools = new Map<string, Connection[]>();
  private activeConnections = new Map<string, Connection[]>();
  private config = {
    maxConnectionsPerHost: 10,
    maxIdleTime: 30000,
    keepAliveTimeout: 60000
  };

  async initialize(): Promise<void> {
    // Start cleanup interval
    setInterval(() => this.cleanupIdleConnections(), 30000);
  }

  async getConnection(service: string): Promise<Connection> {
    const pool = this.pools.get(service) || [];
    
    // Try to reuse an existing connection
    const availableConnection = pool.find(conn => conn.isAvailable);
    if (availableConnection) {
      availableConnection.isAvailable = false;
      availableConnection.lastUsed = Date.now();
      this.moveToActive(service, availableConnection);
      return availableConnection;
    }

    // Create new connection if under limit
    const activeCount = (this.activeConnections.get(service) || []).length;
    if (activeCount < this.config.maxConnectionsPerHost) {
      const newConnection = await this.createConnection(service);
      this.addToActive(service, newConnection);
      return newConnection;
    }

    // Wait for connection to become available
    return this.waitForConnection(service);
  }

  releaseConnection(connection: Connection): void {
    connection.isAvailable = true;
    connection.lastUsed = Date.now();
    
    const service = connection.service;
    this.removeFromActive(service, connection);
    this.addToPool(service, connection);
  }

  getPoolStats(): PoolStats {
    const stats: PoolStats = {
      totalConnections: 0,
      activeConnections: 0,
      idleConnections: 0,
      byService: {}
    };

    for (const [service, connections] of this.pools.entries()) {
      const active = this.activeConnections.get(service) || [];
      stats.byService[service] = {
        total: connections.length + active.length,
        active: active.length,
        idle: connections.length
      };
      stats.totalConnections += stats.byService[service].total;
      stats.activeConnections += active.length;
      stats.idleConnections += connections.length;
    }

    return stats;
  }

  private async createConnection(service: string): Promise<Connection> {
    return {
      id: `${service}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      service,
      isAvailable: false,
      lastUsed: Date.now(),
      createdAt: Date.now()
    };
  }

  private async waitForConnection(service: string): Promise<Connection> {
    return new Promise((resolve) => {
      const checkForConnection = () => {
        const pool = this.pools.get(service) || [];
        const available = pool.find(conn => conn.isAvailable);
        
        if (available) {
          available.isAvailable = false;
          available.lastUsed = Date.now();
          this.moveToActive(service, available);
          resolve(available);
        } else {
          setTimeout(checkForConnection, 100);
        }
      };
      checkForConnection();
    });
  }

  private moveToActive(service: string, connection: Connection): void {
    this.removeFromPool(service, connection);
    this.addToActive(service, connection);
  }

  private addToPool(service: string, connection: Connection): void {
    const pool = this.pools.get(service) || [];
    pool.push(connection);
    this.pools.set(service, pool);
  }

  private removeFromPool(service: string, connection: Connection): void {
    const pool = this.pools.get(service) || [];
    const index = pool.findIndex(conn => conn.id === connection.id);
    if (index !== -1) {
      pool.splice(index, 1);
      this.pools.set(service, pool);
    }
  }

  private addToActive(service: string, connection: Connection): void {
    const active = this.activeConnections.get(service) || [];
    active.push(connection);
    this.activeConnections.set(service, active);
  }

  private removeFromActive(service: string, connection: Connection): void {
    const active = this.activeConnections.get(service) || [];
    const index = active.findIndex(conn => conn.id === connection.id);
    if (index !== -1) {
      active.splice(index, 1);
      this.activeConnections.set(service, active);
    }
  }

  private cleanupIdleConnections(): void {
    const now = Date.now();
    
    for (const [service, pool] of this.pools.entries()) {
      const filtered = pool.filter(conn => 
        now - conn.lastUsed < this.config.maxIdleTime
      );
      this.pools.set(service, filtered);
    }
  }
}

export class SystemResourceMonitor implements ResourceMonitor {
  private metrics: PerformanceMetrics;
  private monitoring = false;

  constructor() {
    this.metrics = {
      cpu: { current: 0, average: 0, peak: 0 },
      memory: { current: 0, average: 0, peak: 0, limit: 0 },
      responseTime: { current: 0, average: 0, p95: 0, p99: 0 },
      throughput: { current: 0, average: 0, peak: 0 },
      errorRate: { current: 0, average: 0 },
      timestamp: Date.now()
    };
  }

  startMonitoring(): void {
    if (this.monitoring) return;
    
    this.monitoring = true;
    this.collectMetrics();
    
    // Collect metrics every 5 seconds
    setInterval(() => {
      if (this.monitoring) {
        this.collectMetrics();
      }
    }, 5000);
  }

  getCurrentUsage(): ResourceUsage {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    return {
      memory: {
        used: memoryUsage.heapUsed,
        total: memoryUsage.heapTotal,
        external: memoryUsage.external,
        percentage: (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system,
        percentage: this.calculateCPUPercentage(cpuUsage)
      },
      uptime: process.uptime()
    };
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  private collectMetrics(): void {
    const usage = this.getCurrentUsage();
    
    // Update CPU metrics
    this.updateMetric(this.metrics.cpu, usage.cpu.percentage);
    
    // Update memory metrics
    this.updateMetric(this.metrics.memory, usage.memory.percentage);
    
    this.metrics.timestamp = Date.now();
  }

  private updateMetric(metric: MetricValue, current: number): void {
    metric.current = current;
    metric.average = (metric.average * 0.9) + (current * 0.1); // Exponential moving average
    metric.peak = Math.max(metric.peak, current);
  }

  private calculateCPUPercentage(cpuUsage: NodeJS.CpuUsage): number {
    // This is a simplified calculation - in production you'd want more sophisticated CPU monitoring
    return (cpuUsage.user + cpuUsage.system) / 1000000; // Convert microseconds to percentage estimate
  }
}

export class SmartRequestOptimizer implements RequestOptimizer {
  private requestStats = new Map<string, RequestStats>();
  private batchProcessor = new BatchProcessor();

  async optimizeRequest(request: OptimizableRequest): Promise<OptimizedRequest> {
    const stats = this.getRequestStats(request.type);
    
    // Apply optimizations based on request type and history
    const optimizations: Optimization[] = [];

    // Add caching if request is cacheable
    if (this.isCacheable(request)) {
      optimizations.push({
        type: 'cache',
        description: 'Add response caching',
        estimatedImprovement: '60% faster for cached responses'
      });
    }

    // Add batching for similar requests
    if (this.isBatchable(request)) {
      optimizations.push({
        type: 'batch',
        description: 'Batch similar requests',
        estimatedImprovement: '40% reduction in API calls'
      });
    }

    // Add compression for large payloads
    if (this.shouldCompress(request)) {
      optimizations.push({
        type: 'compression',
        description: 'Compress request/response data',
        estimatedImprovement: '30% faster transfer'
      });
    }

    // Add timeout optimization
    const optimalTimeout = this.calculateOptimalTimeout(stats);
    if (optimalTimeout !== request.timeout) {
      optimizations.push({
        type: 'timeout',
        description: `Adjust timeout to ${optimalTimeout}ms`,
        estimatedImprovement: 'Better error handling and resource usage'
      });
    }

    return {
      originalRequest: request,
      optimizations,
      estimatedPerformanceGain: this.calculatePerformanceGain(optimizations),
      priority: this.calculatePriority(request, stats)
    };
  }

  async batchRequests(requests: OptimizableRequest[]): Promise<BatchResult[]> {
    return this.batchProcessor.process(requests);
  }

  recordRequestMetrics(request: string, duration: number, success: boolean): void {
    const stats = this.getRequestStats(request);
    
    stats.totalRequests++;
    stats.totalDuration += duration;
    stats.averageDuration = stats.totalDuration / stats.totalRequests;
    
    if (success) {
      stats.successCount++;
    } else {
      stats.errorCount++;
    }
    
    stats.errorRate = stats.errorCount / stats.totalRequests;
    stats.lastUpdated = Date.now();
  }

  private getRequestStats(requestType: string): RequestStats {
    if (!this.requestStats.has(requestType)) {
      this.requestStats.set(requestType, {
        totalRequests: 0,
        successCount: 0,
        errorCount: 0,
        totalDuration: 0,
        averageDuration: 0,
        errorRate: 0,
        lastUpdated: Date.now()
      });
    }
    return this.requestStats.get(requestType)!;
  }

  private isCacheable(request: OptimizableRequest): boolean {
    const cacheableTypes = ['analyze', 'consult', 'validate'];
    return cacheableTypes.includes(request.type) && request.method === 'GET';
  }

  private isBatchable(request: OptimizableRequest): boolean {
    const batchableTypes = ['transform', 'validate'];
    return batchableTypes.includes(request.type);
  }

  private shouldCompress(request: OptimizableRequest): boolean {
    return request.payloadSize && request.payloadSize > 1024 * 10; // 10KB threshold
  }

  private calculateOptimalTimeout(stats: RequestStats): number {
    if (stats.totalRequests < 10) return 30000; // Default 30s
    
    const baseTimeout = stats.averageDuration * 3; // 3x average duration
    return Math.min(Math.max(baseTimeout, 5000), 60000); // Between 5s and 60s
  }

  private calculatePerformanceGain(optimizations: Optimization[]): number {
    // Simple calculation - in production you'd use more sophisticated modeling
    return optimizations.length * 15; // 15% improvement per optimization
  }

  private calculatePriority(request: OptimizableRequest, stats: RequestStats): 'low' | 'medium' | 'high' {
    if (stats.errorRate > 0.1) return 'high'; // High error rate
    if (stats.averageDuration > 10000) return 'high'; // Slow requests
    if (stats.totalRequests > 1000) return 'medium'; // High volume
    return 'low';
  }
}

export class BatchProcessor {
  private batches = new Map<string, BatchGroup>();
  private batchTimeout = 100; // 100ms batch window

  async process(requests: OptimizableRequest[]): Promise<BatchResult[]> {
    const results: BatchResult[] = [];
    
    // Group requests by type
    const groups = this.groupRequests(requests);
    
    for (const [type, groupRequests] of groups.entries()) {
      const batchResult = await this.processBatch(type, groupRequests);
      results.push(...batchResult);
    }
    
    return results;
  }

  private groupRequests(requests: OptimizableRequest[]): Map<string, OptimizableRequest[]> {
    const groups = new Map<string, OptimizableRequest[]>();
    
    for (const request of requests) {
      const key = `${request.type}_${request.endpoint}`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(request);
    }
    
    return groups;
  }

  private async processBatch(type: string, requests: OptimizableRequest[]): Promise<BatchResult[]> {
    if (requests.length === 1) {
      // Single request - process normally
      return [{
        originalRequest: requests[0],
        batchSize: 1,
        processed: true,
        error: null
      }];
    }

    // Process as batch
    try {
      const batchResult = await this.executeBatch(requests);
      return requests.map((request, index) => ({
        originalRequest: request,
        batchSize: requests.length,
        processed: true,
        result: batchResult[index],
        error: null
      }));
    } catch (error) {
      return requests.map(request => ({
        originalRequest: request,
        batchSize: requests.length,
        processed: false,
        error: error instanceof Error ? error.message : 'Batch processing failed'
      }));
    }
  }

  private async executeBatch(requests: OptimizableRequest[]): Promise<any[]> {
    // Simulate batch execution - in production this would make actual batch API calls
    return requests.map(() => ({ success: true, processed: Date.now() }));
  }
}

// Type definitions
export interface CacheEntry {
  value: any;
  expiresAt: number;
  lastAccessed: number;
  size: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate?: number;
  memoryUsage?: number;
}

export interface Connection {
  id: string;
  service: string;
  isAvailable: boolean;
  lastUsed: number;
  createdAt: number;
}

export interface PoolStats {
  totalConnections: number;
  activeConnections: number;
  idleConnections: number;
  byService: Record<string, {
    total: number;
    active: number;
    idle: number;
  }>;
}

export interface ResourceUsage {
  memory: {
    used: number;
    total: number;
    external: number;
    percentage: number;
  };
  cpu: {
    user: number;
    system: number;
    percentage: number;
  };
  uptime: number;
}

export interface MetricValue {
  current: number;
  average: number;
  peak: number;
}

export interface PerformanceMetrics {
  cpu: MetricValue;
  memory: MetricValue & { limit: number };
  responseTime: MetricValue & { p95: number; p99: number };
  throughput: MetricValue;
  errorRate: MetricValue;
  timestamp: number;
}

export interface RequestOptimizer {
  optimizeRequest(request: OptimizableRequest): Promise<OptimizedRequest>;
  batchRequests(requests: OptimizableRequest[]): Promise<BatchResult[]>;
  recordRequestMetrics(request: string, duration: number, success: boolean): void;
}

export interface OptimizableRequest {
  id: string;
  type: string;
  method: string;
  endpoint: string;
  payload?: any;
  payloadSize?: number;
  timeout?: number;
  priority?: 'low' | 'medium' | 'high';
}

export interface OptimizedRequest {
  originalRequest: OptimizableRequest;
  optimizations: Optimization[];
  estimatedPerformanceGain: number;
  priority: 'low' | 'medium' | 'high';
}

export interface Optimization {
  type: 'cache' | 'batch' | 'compression' | 'timeout' | 'parallel';
  description: string;
  estimatedImprovement: string;
}

export interface RequestStats {
  totalRequests: number;
  successCount: number;
  errorCount: number;
  totalDuration: number;
  averageDuration: number;
  errorRate: number;
  lastUpdated: number;
}

export interface BatchGroup {
  type: string;
  requests: OptimizableRequest[];
  createdAt: number;
}

export interface BatchResult {
  originalRequest: OptimizableRequest;
  batchSize: number;
  processed: boolean;
  result?: any;
  error?: string | null;
}