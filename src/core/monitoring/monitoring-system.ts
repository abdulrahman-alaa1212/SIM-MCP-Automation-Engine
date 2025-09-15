/**
 * Comprehensive Monitoring and Logging System
 * Implements audit logging, performance metrics, and system monitoring
 */

export interface MonitoringSystem {
  auditLogger: AuditLogger;
  metricsCollector: MetricsCollector;
  alertManager: AlertManager;
  dashboardProvider: DashboardProvider;
}

export interface AuditLogger {
  logEvent(event: AuditEvent): Promise<void>;
  logUserAction(action: UserAction): Promise<void>;
  logSystemEvent(event: SystemEvent): Promise<void>;
  logSecurityEvent(event: SecurityEvent): Promise<void>;
  queryLogs(query: LogQuery): Promise<AuditEvent[]>;
}

export interface MetricsCollector {
  recordMetric(metric: Metric): void;
  incrementCounter(name: string, labels?: Labels): void;
  recordDuration(name: string, duration: number, labels?: Labels): void;
  setGauge(name: string, value: number, labels?: Labels): void;
  getMetrics(): Promise<MetricSnapshot[]>;
}

export class EnhancedMonitoringSystem implements MonitoringSystem {
  public auditLogger: AuditLogger;
  public metricsCollector: MetricsCollector;
  public alertManager: AlertManager;
  public dashboardProvider: DashboardProvider;

  constructor() {
    this.auditLogger = new StructuredAuditLogger();
    this.metricsCollector = new PrometheusMetricsCollector();
    this.alertManager = new SmartAlertManager();
    this.dashboardProvider = new RealTimeDashboardProvider();
  }

  async initialize(): Promise<void> {
    await this.auditLogger.initialize();
    await this.metricsCollector.initialize();
    await this.alertManager.initialize();
    this.startSystemMonitoring();
  }

  private startSystemMonitoring(): void {
    // Monitor system health every 30 seconds
    setInterval(async () => {
      await this.collectSystemMetrics();
    }, 30000);

    // Log system events
    process.on('uncaughtException', (error) => {
      this.auditLogger.logSystemEvent({
        type: 'uncaught_exception',
        severity: 'critical',
        timestamp: new Date(),
        details: { error: error.message, stack: error.stack },
        metadata: { source: 'process', component: 'system' }
      });
    });

    process.on('unhandledRejection', (reason, promise) => {
      this.auditLogger.logSystemEvent({
        type: 'unhandled_rejection',
        severity: 'high',
        timestamp: new Date(),
        details: { reason, promise: promise.toString() },
        metadata: { source: 'process', component: 'system' }
      });
    });
  }

  private async collectSystemMetrics(): Promise<void> {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    this.metricsCollector.setGauge('system_memory_used', memoryUsage.heapUsed);
    this.metricsCollector.setGauge('system_memory_total', memoryUsage.heapTotal);
    this.metricsCollector.setGauge('system_cpu_user', cpuUsage.user);
    this.metricsCollector.setGauge('system_cpu_system', cpuUsage.system);
    this.metricsCollector.setGauge('system_uptime', process.uptime());
  }
}

export class StructuredAuditLogger implements AuditLogger {
  private logBuffer: AuditEvent[] = [];
  private flushInterval = 5000; // 5 seconds
  private maxBufferSize = 1000;

  async initialize(): Promise<void> {
    // Start log flushing
    setInterval(() => {
      this.flushLogs();
    }, this.flushInterval);
  }

  async logEvent(event: AuditEvent): Promise<void> {
    const enrichedEvent = this.enrichEvent(event);
    this.addToBuffer(enrichedEvent);
    
    // Immediate flush for critical events
    if (event.severity === 'critical') {
      await this.flushLogs();
    }
  }

  async logUserAction(action: UserAction): Promise<void> {
    const event: AuditEvent = {
      id: this.generateEventId(),
      type: 'user_action',
      severity: 'info',
      timestamp: new Date(),
      userId: action.userId,
      sessionId: action.sessionId,
      details: {
        action: action.action,
        resource: action.resource,
        parameters: action.parameters,
        userAgent: action.userAgent,
        ipAddress: action.ipAddress
      },
      metadata: {
        source: 'user_interface',
        component: action.component || 'unknown'
      }
    };

    await this.logEvent(event);
  }

  async logSystemEvent(event: SystemEvent): Promise<void> {
    const auditEvent: AuditEvent = {
      id: this.generateEventId(),
      type: event.type,
      severity: event.severity,
      timestamp: event.timestamp,
      details: event.details,
      metadata: {
        source: 'system',
        component: event.metadata?.component || 'system',
        ...event.metadata
      }
    };

    await this.logEvent(auditEvent);
  }

  async logSecurityEvent(event: SecurityEvent): Promise<void> {
    const auditEvent: AuditEvent = {
      id: this.generateEventId(),
      type: 'security_event',
      severity: event.severity,
      timestamp: new Date(),
      userId: event.userId,
      sessionId: event.sessionId,
      details: {
        eventType: event.eventType,
        description: event.description,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        additionalData: event.additionalData
      },
      metadata: {
        source: 'security',
        component: 'auth',
        riskLevel: event.riskLevel
      }
    };

    await this.logEvent(auditEvent);
  }

  async queryLogs(query: LogQuery): Promise<AuditEvent[]> {
    // In production, this would query a database or log aggregation system
    const filteredLogs = this.logBuffer.filter(event => {
      if (query.startTime && event.timestamp < query.startTime) return false;
      if (query.endTime && event.timestamp > query.endTime) return false;
      if (query.severity && event.severity !== query.severity) return false;
      if (query.type && event.type !== query.type) return false;
      if (query.userId && event.userId !== query.userId) return false;
      if (query.component && event.metadata?.component !== query.component) return false;
      return true;
    });

    return filteredLogs.slice(0, query.limit || 100);
  }

  private enrichEvent(event: AuditEvent): AuditEvent {
    return {
      ...event,
      id: event.id || this.generateEventId(),
      timestamp: event.timestamp || new Date(),
      metadata: {
        ...event.metadata,
        hostname: process.env.HOSTNAME || 'unknown',
        nodeVersion: process.version,
        environment: process.env.NODE_ENV || 'development'
      }
    };
  }

  private addToBuffer(event: AuditEvent): void {
    this.logBuffer.push(event);
    
    if (this.logBuffer.length >= this.maxBufferSize) {
      this.flushLogs();
    }
  }

  private async flushLogs(): Promise<void> {
    if (this.logBuffer.length === 0) return;

    const logsToFlush = [...this.logBuffer];
    this.logBuffer = [];

    try {
      // In production, write to database, file, or log aggregation service
      console.log(`[AUDIT] Flushing ${logsToFlush.length} log entries`);
      
      // Example: Write to file or send to log service
      for (const log of logsToFlush) {
        this.writeLogEntry(log);
      }
    } catch (error) {
      console.error('Failed to flush audit logs:', error);
      // Re-add logs to buffer for retry
      this.logBuffer.unshift(...logsToFlush);
    }
  }

  private writeLogEntry(event: AuditEvent): void {
    const logEntry = {
      timestamp: event.timestamp.toISOString(),
      level: this.mapSeverityToLevel(event.severity),
      message: `${event.type}: ${JSON.stringify(event.details)}`,
      ...event
    };

    console.log(JSON.stringify(logEntry));
  }

  private mapSeverityToLevel(severity: string): string {
    const mapping: Record<string, string> = {
      'info': 'info',
      'low': 'info',
      'medium': 'warn',
      'high': 'error',
      'critical': 'error'
    };
    return mapping[severity] || 'info';
  }

  private generateEventId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export class PrometheusMetricsCollector implements MetricsCollector {
  private metrics = new Map<string, MetricData>();
  private counters = new Map<string, number>();
  private gauges = new Map<string, number>();
  private histograms = new Map<string, number[]>();

  async initialize(): Promise<void> {
    // Initialize default metrics
    this.initializeDefaultMetrics();
  }

  recordMetric(metric: Metric): void {
    const key = this.getMetricKey(metric.name, metric.labels);
    
    const existing = this.metrics.get(key) || {
      name: metric.name,
      type: metric.type,
      value: 0,
      labels: metric.labels || {},
      timestamp: Date.now(),
      history: []
    };

    existing.value = metric.value;
    existing.timestamp = Date.now();
    existing.history.push({ value: metric.value, timestamp: existing.timestamp });

    // Keep only last 100 values
    if (existing.history.length > 100) {
      existing.history = existing.history.slice(-100);
    }

    this.metrics.set(key, existing);
  }

  incrementCounter(name: string, labels?: Labels): void {
    const key = this.getMetricKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + 1);
    
    this.recordMetric({
      name,
      type: 'counter',
      value: current + 1,
      labels,
      timestamp: Date.now()
    });
  }

  recordDuration(name: string, duration: number, labels?: Labels): void {
    const key = this.getMetricKey(name, labels);
    const history = this.histograms.get(key) || [];
    history.push(duration);
    
    // Keep only last 1000 measurements
    if (history.length > 1000) {
      history.splice(0, history.length - 1000);
    }
    
    this.histograms.set(key, history);
    
    this.recordMetric({
      name,
      type: 'histogram',
      value: duration,
      labels,
      timestamp: Date.now()
    });
  }

  setGauge(name: string, value: number, labels?: Labels): void {
    const key = this.getMetricKey(name, labels);
    this.gauges.set(key, value);
    
    this.recordMetric({
      name,
      type: 'gauge',
      value,
      labels,
      timestamp: Date.now()
    });
  }

  async getMetrics(): Promise<MetricSnapshot[]> {
    const snapshots: MetricSnapshot[] = [];
    
    for (const [key, metric] of this.metrics.entries()) {
      snapshots.push({
        name: metric.name,
        type: metric.type,
        value: metric.value,
        labels: metric.labels,
        timestamp: metric.timestamp,
        statistics: this.calculateStatistics(metric)
      });
    }

    return snapshots;
  }

  private initializeDefaultMetrics(): void {
    // HTTP request metrics
    this.recordMetric({
      name: 'http_requests_total',
      type: 'counter',
      value: 0,
      timestamp: Date.now()
    });

    // Response time metrics
    this.recordMetric({
      name: 'http_request_duration_seconds',
      type: 'histogram',
      value: 0,
      timestamp: Date.now()
    });

    // MCP tool usage metrics
    this.recordMetric({
      name: 'mcp_tool_calls_total',
      type: 'counter',
      value: 0,
      timestamp: Date.now()
    });

    // Workflow processing metrics
    this.recordMetric({
      name: 'workflows_processed_total',
      type: 'counter',
      value: 0,
      timestamp: Date.now()
    });
  }

  private getMetricKey(name: string, labels?: Labels): string {
    if (!labels || Object.keys(labels).length === 0) {
      return name;
    }
    
    const labelString = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}="${value}"`)
      .join(',');
    
    return `${name}{${labelString}}`;
  }

  private calculateStatistics(metric: MetricData): MetricStatistics {
    const values = metric.history.map(h => h.value);
    
    if (values.length === 0) {
      return { min: 0, max: 0, avg: 0, p50: 0, p95: 0, p99: 0 };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    
    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      avg: sum / values.length,
      p50: this.percentile(sorted, 0.5),
      p95: this.percentile(sorted, 0.95),
      p99: this.percentile(sorted, 0.99)
    };
  }

  private percentile(sortedArray: number[], p: number): number {
    const index = Math.ceil(sortedArray.length * p) - 1;
    return sortedArray[Math.max(0, index)];
  }
}

export class SmartAlertManager implements AlertManager {
  private alerts = new Map<string, Alert>();
  private rules = new Map<string, AlertRule>();
  private channels = new Map<string, NotificationChannel>();

  async initialize(): Promise<void> {
    this.setupDefaultRules();
    this.setupDefaultChannels();
    this.startAlertProcessing();
  }

  async createAlert(alert: Alert): Promise<void> {
    alert.id = alert.id || this.generateAlertId();
    alert.createdAt = alert.createdAt || new Date();
    alert.status = alert.status || 'active';
    
    this.alerts.set(alert.id, alert);
    await this.processAlert(alert);
  }

  async resolveAlert(alertId: string, resolution: string): Promise<void> {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.status = 'resolved';
      alert.resolvedAt = new Date();
      alert.resolution = resolution;
      this.alerts.set(alertId, alert);
    }
  }

  async addRule(rule: AlertRule): Promise<void> {
    this.rules.set(rule.id, rule);
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).filter(alert => alert.status === 'active');
  }

  private setupDefaultRules(): void {
    // High error rate rule
    this.addRule({
      id: 'high_error_rate',
      name: 'High Error Rate',
      condition: 'error_rate > 0.1',
      severity: 'high',
      description: 'Error rate exceeded 10%',
      enabled: true,
      cooldown: 300000 // 5 minutes
    });

    // High response time rule
    this.addRule({
      id: 'high_response_time',
      name: 'High Response Time',
      condition: 'avg_response_time > 10000',
      severity: 'medium',
      description: 'Average response time exceeded 10 seconds',
      enabled: true,
      cooldown: 600000 // 10 minutes
    });

    // Memory usage rule
    this.addRule({
      id: 'high_memory_usage',
      name: 'High Memory Usage',
      condition: 'memory_usage > 0.9',
      severity: 'high',
      description: 'Memory usage exceeded 90%',
      enabled: true,
      cooldown: 300000 // 5 minutes
    });
  }

  private setupDefaultChannels(): void {
    this.channels.set('console', {
      id: 'console',
      type: 'console',
      name: 'Console Logging',
      config: {},
      enabled: true
    });

    this.channels.set('webhook', {
      id: 'webhook',
      type: 'webhook',
      name: 'Webhook Notifications',
      config: {
        url: process.env.ALERT_WEBHOOK_URL || 'http://localhost:3000/alerts'
      },
      enabled: !!process.env.ALERT_WEBHOOK_URL
    });
  }

  private startAlertProcessing(): void {
    // Check alert rules every minute
    setInterval(() => {
      this.evaluateRules();
    }, 60000);
  }

  private async evaluateRules(): Promise<void> {
    for (const rule of this.rules.values()) {
      if (!rule.enabled) continue;
      
      try {
        const shouldAlert = await this.evaluateRule(rule);
        if (shouldAlert) {
          await this.createAlert({
            id: `${rule.id}_${Date.now()}`,
            ruleId: rule.id,
            severity: rule.severity,
            title: rule.name,
            description: rule.description,
            createdAt: new Date(),
            status: 'active',
            metadata: { rule: rule.id }
          });
        }
      } catch (error) {
        console.error(`Failed to evaluate rule ${rule.id}:`, error);
      }
    }
  }

  private async evaluateRule(rule: AlertRule): Promise<boolean> {
    // Simple rule evaluation - in production you'd use a proper expression evaluator
    // This is just for demonstration
    if (rule.condition.includes('error_rate > 0.1')) {
      // Check if error rate is high
      return Math.random() > 0.95; // 5% chance for demo
    }
    
    if (rule.condition.includes('avg_response_time > 10000')) {
      // Check response time
      return Math.random() > 0.98; // 2% chance for demo
    }
    
    return false;
  }

  private async processAlert(alert: Alert): Promise<void> {
    // Send notifications through all enabled channels
    for (const channel of this.channels.values()) {
      if (channel.enabled) {
        await this.sendNotification(channel, alert);
      }
    }
  }

  private async sendNotification(channel: NotificationChannel, alert: Alert): Promise<void> {
    try {
      switch (channel.type) {
        case 'console':
          console.log(`[ALERT] ${alert.severity.toUpperCase()}: ${alert.title} - ${alert.description}`);
          break;
        case 'webhook':
          if (channel.config.url) {
            await fetch(channel.config.url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(alert)
            });
          }
          break;
      }
    } catch (error) {
      console.error(`Failed to send notification via ${channel.type}:`, error);
    }
  }

  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export class RealTimeDashboardProvider implements DashboardProvider {
  async getDashboard(): Promise<Dashboard> {
    // In production, this would aggregate data from various sources
    return {
      title: 'SIM-MCP Automation Engine Dashboard',
      timestamp: new Date(),
      sections: [
        await this.getSystemHealthSection(),
        await this.getPerformanceSection(),
        await this.getWorkflowSection(),
        await this.getSecuritySection()
      ]
    };
  }

  private async getSystemHealthSection(): Promise<DashboardSection> {
    return {
      id: 'system_health',
      title: 'System Health',
      widgets: [
        {
          id: 'uptime',
          type: 'metric',
          title: 'Uptime',
          value: Math.floor(process.uptime()),
          unit: 'seconds',
          status: 'healthy'
        },
        {
          id: 'memory_usage',
          type: 'gauge',
          title: 'Memory Usage',
          value: Math.round((process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100),
          unit: '%',
          status: 'healthy',
          threshold: { warning: 80, critical: 90 }
        }
      ]
    };
  }

  private async getPerformanceSection(): Promise<DashboardSection> {
    return {
      id: 'performance',
      title: 'Performance Metrics',
      widgets: [
        {
          id: 'response_time',
          type: 'chart',
          title: 'Average Response Time',
          value: 250,
          unit: 'ms',
          status: 'healthy',
          data: this.generateTimeSeriesData(24, 100, 500)
        },
        {
          id: 'throughput',
          type: 'metric',
          title: 'Requests/Hour',
          value: 1250,
          unit: 'req/h',
          status: 'healthy'
        }
      ]
    };
  }

  private async getWorkflowSection(): Promise<DashboardSection> {
    return {
      id: 'workflows',
      title: 'Workflow Processing',
      widgets: [
        {
          id: 'workflows_processed',
          type: 'metric',
          title: 'Workflows Processed',
          value: 42,
          unit: 'workflows',
          status: 'healthy'
        },
        {
          id: 'success_rate',
          type: 'gauge',
          title: 'Success Rate',
          value: 98.5,
          unit: '%',
          status: 'healthy',
          threshold: { warning: 95, critical: 90 }
        }
      ]
    };
  }

  private async getSecuritySection(): Promise<DashboardSection> {
    return {
      id: 'security',
      title: 'Security',
      widgets: [
        {
          id: 'auth_failures',
          type: 'metric',
          title: 'Auth Failures (24h)',
          value: 3,
          unit: 'failures',
          status: 'healthy'
        },
        {
          id: 'security_alerts',
          type: 'list',
          title: 'Recent Security Events',
          data: [
            { time: '10:30', event: 'Successful login', user: 'user@example.com' },
            { time: '09:15', event: 'API key rotation', user: 'system' }
          ]
        }
      ]
    };
  }

  private generateTimeSeriesData(hours: number, min: number, max: number): TimeSeriesPoint[] {
    const data: TimeSeriesPoint[] = [];
    const now = Date.now();
    
    for (let i = hours; i >= 0; i--) {
      data.push({
        timestamp: new Date(now - (i * 3600000)),
        value: Math.floor(Math.random() * (max - min) + min)
      });
    }
    
    return data;
  }
}

// Type definitions
export interface AuditEvent {
  id: string;
  type: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  userId?: string;
  sessionId?: string;
  details: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface UserAction {
  userId: string;
  sessionId?: string;
  action: string;
  resource: string;
  parameters?: Record<string, any>;
  userAgent?: string;
  ipAddress?: string;
  component?: string;
}

export interface SystemEvent {
  type: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  details: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface SecurityEvent {
  eventType: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  sessionId?: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  riskLevel?: 'low' | 'medium' | 'high';
  additionalData?: Record<string, any>;
}

export interface LogQuery {
  startTime?: Date;
  endTime?: Date;
  severity?: string;
  type?: string;
  userId?: string;
  component?: string;
  limit?: number;
}

export interface Metric {
  name: string;
  type: 'counter' | 'gauge' | 'histogram';
  value: number;
  labels?: Labels;
  timestamp: number;
}

export interface Labels {
  [key: string]: string;
}

export interface MetricData {
  name: string;
  type: string;
  value: number;
  labels: Labels;
  timestamp: number;
  history: Array<{ value: number; timestamp: number }>;
}

export interface MetricSnapshot {
  name: string;
  type: string;
  value: number;
  labels: Labels;
  timestamp: number;
  statistics: MetricStatistics;
}

export interface MetricStatistics {
  min: number;
  max: number;
  avg: number;
  p50: number;
  p95: number;
  p99: number;
}

export interface Alert {
  id: string;
  ruleId?: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  createdAt: Date;
  resolvedAt?: Date;
  status: 'active' | 'resolved' | 'suppressed';
  resolution?: string;
  metadata?: Record<string, any>;
}

export interface AlertRule {
  id: string;
  name: string;
  condition: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  description: string;
  enabled: boolean;
  cooldown: number;
}

export interface NotificationChannel {
  id: string;
  type: 'console' | 'email' | 'slack' | 'webhook';
  name: string;
  config: Record<string, any>;
  enabled: boolean;
}

export interface AlertManager {
  createAlert(alert: Alert): Promise<void>;
  resolveAlert(alertId: string, resolution: string): Promise<void>;
  addRule(rule: AlertRule): Promise<void>;
  getActiveAlerts(): Promise<Alert[]>;
}

export interface Dashboard {
  title: string;
  timestamp: Date;
  sections: DashboardSection[];
}

export interface DashboardSection {
  id: string;
  title: string;
  widgets: Widget[];
}

export interface Widget {
  id: string;
  type: 'metric' | 'gauge' | 'chart' | 'list';
  title: string;
  value?: number;
  unit?: string;
  status?: 'healthy' | 'warning' | 'critical';
  threshold?: { warning: number; critical: number };
  data?: any;
}

export interface TimeSeriesPoint {
  timestamp: Date;
  value: number;
}

export interface DashboardProvider {
  getDashboard(): Promise<Dashboard>;
}