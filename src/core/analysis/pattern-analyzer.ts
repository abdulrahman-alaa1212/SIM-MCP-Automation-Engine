/**
 * Pattern Analysis Engine
 * Detects architectural patterns and anti-patterns in workflows
 */

import { logger, loggers } from '../../utils/logger';
import { ErrorHandler, AutomationError, ErrorContext } from '../error-handler';

export interface ArchitecturalPattern {
  name: string;
  type: PatternType;
  confidence: number;
  description: string;
  benefits: string[];
  tradeoffs: string[];
  examples: string[];
  applicability: string[];
}

export interface AntiPattern {
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  impact: string;
  remediation: string[];
  examples: string[];
}

export interface PatternAnalysisResult {
  detectedPatterns: ArchitecturalPattern[];
  antiPatterns: AntiPattern[];
  recommendations: PatternRecommendation[];
  overallScore: number;
  complexity: ComplexityMetrics;
}

export interface PatternRecommendation {
  type: 'adopt' | 'avoid' | 'modify';
  pattern: string;
  reason: string;
  priority: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
}

export interface ComplexityMetrics {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  maintainabilityIndex: number;
  testability: number;
}

export enum PatternType {
  ARCHITECTURAL = 'architectural',
  INTEGRATION = 'integration',
  DATA_FLOW = 'data_flow',
  ERROR_HANDLING = 'error_handling',
  SECURITY = 'security',
  PERFORMANCE = 'performance'
}

export class PatternAnalyzer {
  private errorHandler: ErrorHandler;
  private patternDefinitions: Map<string, PatternDefinition> = new Map();
  private antiPatternDefinitions: Map<string, AntiPatternDefinition> = new Map();

  constructor() {
    this.errorHandler = new ErrorHandler();
    this.initializePatternDefinitions();
    this.initializeAntiPatternDefinitions();
  }

  /**
   * Analyze workflow for patterns and anti-patterns
   */
  async analyzePatterns(workflow: any, context?: any): Promise<PatternAnalysisResult> {
    const errorContext: ErrorContext = {
      operation: 'analyze_patterns',
      component: 'pattern_analyzer',
      metadata: { workflowName: workflow.name }
    };

    try {
      loggers.workflow('Starting pattern analysis', { workflow: workflow.name });

      // Parse workflow structure
      const workflowStructure = this.parseWorkflowStructure(workflow);
      
      // Detect architectural patterns
      const detectedPatterns = await this.detectPatterns(workflowStructure);
      
      // Detect anti-patterns
      const antiPatterns = await this.detectAntiPatterns(workflowStructure);
      
      // Calculate complexity metrics
      const complexity = this.calculateComplexityMetrics(workflowStructure);
      
      // Generate recommendations
      const recommendations = this.generateRecommendations(
        detectedPatterns,
        antiPatterns,
        complexity
      );
      
      // Calculate overall score
      const overallScore = this.calculateOverallScore(
        detectedPatterns,
        antiPatterns,
        complexity
      );

      const result: PatternAnalysisResult = {
        detectedPatterns,
        antiPatterns,
        recommendations,
        overallScore,
        complexity
      };

      loggers.workflow('Pattern analysis completed', {
        patternsFound: detectedPatterns.length,
        antiPatternsFound: antiPatterns.length,
        overallScore
      });

      return result;

    } catch (error) {
      await this.errorHandler.handleError(error as Error, errorContext);
      throw error;
    }
  }

  /**
   * Initialize pattern definitions
   */
  private initializePatternDefinitions(): void {
    // Event-Driven Architecture
    this.patternDefinitions.set('event_driven', {
      name: 'Event-Driven Architecture',
      type: PatternType.ARCHITECTURAL,
      detector: (structure) => this.detectEventDrivenPattern(structure),
      benefits: [
        'Loose coupling between components',
        'High scalability',
        'Real-time processing capabilities',
        'Fault tolerance'
      ],
      tradeoffs: [
        'Increased complexity',
        'Debugging challenges',
        'Event ordering issues',
        'Eventual consistency'
      ],
      applicability: [
        'Real-time systems',
        'Microservices architecture',
        'IoT applications',
        'Reactive systems'
      ]
    });

    // Pipeline Pattern
    this.patternDefinitions.set('pipeline', {
      name: 'Pipeline Pattern',
      type: PatternType.DATA_FLOW,
      detector: (structure) => this.detectPipelinePattern(structure),
      benefits: [
        'Clear data flow',
        'Easy to understand and maintain',
        'Parallel processing opportunities',
        'Modular design'
      ],
      tradeoffs: [
        'Sequential bottlenecks',
        'Error propagation',
        'Limited flexibility'
      ],
      applicability: [
        'Data processing',
        'ETL workflows',
        'Content processing',
        'Batch operations'
      ]
    });

    // Circuit Breaker Pattern
    this.patternDefinitions.set('circuit_breaker', {
      name: 'Circuit Breaker Pattern',
      type: PatternType.ERROR_HANDLING,
      detector: (structure) => this.detectCircuitBreakerPattern(structure),
      benefits: [
        'Fault tolerance',
        'Graceful degradation',
        'System stability',
        'Resource protection'
      ],
      tradeoffs: [
        'Added complexity',
        'Configuration overhead',
        'Monitoring requirements'
      ],
      applicability: [
        'External service calls',
        'Distributed systems',
        'High-availability systems'
      ]
    });
  }

  /**
   * Initialize anti-pattern definitions
   */
  private initializeAntiPatternDefinitions(): void {
    // God Object Anti-Pattern
    this.antiPatternDefinitions.set('god_object', {
      name: 'God Object',
      severity: 'high',
      detector: (structure) => this.detectGodObjectAntiPattern(structure),
      impact: 'Reduces maintainability, increases coupling, makes testing difficult',
      remediation: [
        'Break down large components into smaller, focused ones',
        'Apply Single Responsibility Principle',
        'Use composition over inheritance',
        'Implement proper separation of concerns'
      ]
    });

    // Spaghetti Code Anti-Pattern
    this.antiPatternDefinitions.set('spaghetti_code', {
      name: 'Spaghetti Code',
      severity: 'medium',
      detector: (structure) => this.detectSpaghettiCodeAntiPattern(structure),
      impact: 'Makes code hard to follow, debug, and maintain',
      remediation: [
        'Refactor complex control flows',
        'Implement clear naming conventions',
        'Add proper documentation',
        'Use structured programming principles'
      ]
    });

    // Copy-Paste Programming Anti-Pattern
    this.antiPatternDefinitions.set('copy_paste', {
      name: 'Copy-Paste Programming',
      severity: 'medium',
      detector: (structure) => this.detectCopyPasteAntiPattern(structure),
      impact: 'Code duplication, maintenance overhead, inconsistent behavior',
      remediation: [
        'Extract common functionality into reusable components',
        'Create shared libraries or modules',
        'Implement proper abstraction layers',
        'Use configuration-driven approaches'
      ]
    });
  }

  /**
   * Parse workflow structure for analysis
   */
  private parseWorkflowStructure(workflow: any): WorkflowStructure {
    const nodes = workflow.nodes || workflow.blocks || [];
    const connections = workflow.connections || workflow.edges || [];

    return {
      nodes: nodes.map((node: any, index: number) => ({
        id: node.id || `node_${index}`,
        name: node.name || `Node ${index}`,
        type: node.type,
        parameters: node.parameters || node.config || {},
        position: node.position || [0, 0]
      })),
      connections: connections.map((conn: any) => ({
        source: conn.from || conn.source,
        target: conn.to || conn.target,
        type: conn.type || 'main'
      })),
      metadata: workflow.metadata || {}
    };
  }

  /**
   * Detect architectural patterns
   */
  private async detectPatterns(structure: WorkflowStructure): Promise<ArchitecturalPattern[]> {
    const patterns: ArchitecturalPattern[] = [];

    for (const [key, definition] of this.patternDefinitions.entries()) {
      const confidence = definition.detector(structure);
      
      if (confidence > 0.5) {
        patterns.push({
          name: definition.name,
          type: definition.type,
          confidence,
          description: this.generatePatternDescription(definition, structure),
          benefits: definition.benefits,
          tradeoffs: definition.tradeoffs,
          examples: this.findPatternExamples(definition, structure),
          applicability: definition.applicability
        });
      }
    }

    return patterns.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Detect anti-patterns
   */
  private async detectAntiPatterns(structure: WorkflowStructure): Promise<AntiPattern[]> {
    const antiPatterns: AntiPattern[] = [];

    for (const [key, definition] of this.antiPatternDefinitions.entries()) {
      const detected = definition.detector(structure);
      
      if (detected) {
        antiPatterns.push({
          name: definition.name,
          severity: definition.severity,
          description: this.generateAntiPatternDescription(definition, structure),
          impact: definition.impact,
          remediation: definition.remediation,
          examples: this.findAntiPatternExamples(definition, structure)
        });
      }
    }

    return antiPatterns.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  // Pattern detection methods
  private detectEventDrivenPattern(structure: WorkflowStructure): number {
    const triggerNodes = structure.nodes.filter(node => 
      node.type.includes('webhook') || 
      node.type.includes('trigger') || 
      node.type.includes('starter')
    );
    
    const eventProcessingNodes = structure.nodes.filter(node =>
      node.type.includes('event') ||
      node.type.includes('message') ||
      node.type.includes('queue')
    );

    if (triggerNodes.length === 0) return 0;
    
    const eventDrivenRatio = (triggerNodes.length + eventProcessingNodes.length) / structure.nodes.length;
    return Math.min(1.0, eventDrivenRatio * 2);
  }

  private detectPipelinePattern(structure: WorkflowStructure): number {
    if (structure.nodes.length < 3) return 0;

    // Check for linear flow
    const nodeConnections = new Map<string, number>();
    for (const conn of structure.connections) {
      nodeConnections.set(conn.source, (nodeConnections.get(conn.source) || 0) + 1);
      nodeConnections.set(conn.target, (nodeConnections.get(conn.target) || 0) + 1);
    }

    const linearNodes = Array.from(nodeConnections.values()).filter(count => count <= 2);
    const linearRatio = linearNodes.length / structure.nodes.length;

    return linearRatio > 0.7 ? 0.8 : 0;
  }

  private detectCircuitBreakerPattern(structure: WorkflowStructure): number {
    const errorHandlingNodes = structure.nodes.filter(node =>
      node.type.includes('error') ||
      node.type.includes('retry') ||
      node.type.includes('fallback') ||
      node.parameters.errorHandling
    );

    const externalCallNodes = structure.nodes.filter(node =>
      node.type.includes('http') ||
      node.type.includes('api') ||
      node.type.includes('webhook')
    );

    if (externalCallNodes.length === 0) return 0;

    const protectionRatio = errorHandlingNodes.length / externalCallNodes.length;
    return Math.min(1.0, protectionRatio);
  }

  // Anti-pattern detection methods
  private detectGodObjectAntiPattern(structure: WorkflowStructure): boolean {
    const largeNodes = structure.nodes.filter(node => {
      const paramCount = Object.keys(node.parameters).length;
      const nameLength = node.name.length;
      return paramCount > 10 || nameLength > 50;
    });

    return largeNodes.length > 0;
  }

  private detectSpaghettiCodeAntiPattern(structure: WorkflowStructure): boolean {
    // Check for excessive branching and complex control flow
    const branchingNodes = structure.nodes.filter(node =>
      node.type.includes('if') ||
      node.type.includes('switch') ||
      node.type.includes('condition')
    );

    const branchingRatio = branchingNodes.length / structure.nodes.length;
    return branchingRatio > 0.3;
  }

  private detectCopyPasteAntiPattern(structure: WorkflowStructure): boolean {
    // Look for nodes with very similar names or configurations
    const nodeSignatures = structure.nodes.map(node => ({
      type: node.type,
      paramKeys: Object.keys(node.parameters).sort().join(',')
    }));

    const duplicates = nodeSignatures.filter((sig, index) =>
      nodeSignatures.findIndex(s => s.type === sig.type && s.paramKeys === sig.paramKeys) !== index
    );

    return duplicates.length > 0;
  }

  /**
   * Calculate complexity metrics
   */
  private calculateComplexityMetrics(structure: WorkflowStructure): ComplexityMetrics {
    const cyclomaticComplexity = this.calculateCyclomaticComplexity(structure);
    const cognitiveComplexity = this.calculateCognitiveComplexity(structure);
    const maintainabilityIndex = this.calculateMaintainabilityIndex(structure);
    const testability = this.calculateTestability(structure);

    return {
      cyclomaticComplexity,
      cognitiveComplexity,
      maintainabilityIndex,
      testability
    };
  }

  private calculateCyclomaticComplexity(structure: WorkflowStructure): number {
    // Simplified cyclomatic complexity calculation
    const decisionNodes = structure.nodes.filter(node =>
      node.type.includes('if') ||
      node.type.includes('switch') ||
      node.type.includes('condition') ||
      node.type.includes('loop')
    );

    return 1 + decisionNodes.length;
  }

  private calculateCognitiveComplexity(structure: WorkflowStructure): number {
    // Simplified cognitive complexity
    let complexity = 0;
    
    for (const node of structure.nodes) {
      if (node.type.includes('if') || node.type.includes('condition')) {
        complexity += 1;
      }
      if (node.type.includes('loop') || node.type.includes('repeat')) {
        complexity += 2;
      }
      if (node.type.includes('try') || node.type.includes('catch')) {
        complexity += 1;
      }
    }

    return complexity;
  }

  private calculateMaintainabilityIndex(structure: WorkflowStructure): number {
    // Simplified maintainability index (0-100 scale)
    const nodeCount = structure.nodes.length;
    const connectionCount = structure.connections.length;
    const complexity = this.calculateCyclomaticComplexity(structure);

    // Higher node count and complexity reduce maintainability
    const baseScore = 100;
    const nodesPenalty = Math.min(30, nodeCount * 0.5);
    const complexityPenalty = Math.min(40, complexity * 2);
    const connectionsPenalty = Math.min(20, connectionCount * 0.3);

    return Math.max(0, baseScore - nodesPenalty - complexityPenalty - connectionsPenalty);
  }

  private calculateTestability(structure: WorkflowStructure): number {
    // Testability score (0-1 scale)
    const totalNodes = structure.nodes.length;
    if (totalNodes === 0) return 1;

    const testableNodes = structure.nodes.filter(node =>
      !node.type.includes('webhook') &&
      !node.type.includes('trigger') &&
      !node.type.includes('timer')
    );

    return testableNodes.length / totalNodes;
  }

  /**
   * Generate pattern recommendations
   */
  private generateRecommendations(
    patterns: ArchitecturalPattern[],
    antiPatterns: AntiPattern[],
    complexity: ComplexityMetrics
  ): PatternRecommendation[] {
    const recommendations: PatternRecommendation[] = [];

    // Recommend addressing critical anti-patterns first
    for (const antiPattern of antiPatterns) {
      if (antiPattern.severity === 'critical' || antiPattern.severity === 'high') {
        recommendations.push({
          type: 'avoid',
          pattern: antiPattern.name,
          reason: antiPattern.impact,
          priority: antiPattern.severity === 'critical' ? 'high' : 'medium',
          effort: 'medium',
          impact: 'high'
        });
      }
    }

    // Recommend adopting beneficial patterns
    const missingPatterns = this.identifyMissingPatterns(patterns, complexity);
    for (const pattern of missingPatterns) {
      recommendations.push({
        type: 'adopt',
        pattern: pattern.name,
        reason: pattern.reason,
        priority: pattern.priority,
        effort: pattern.effort,
        impact: pattern.impact
      });
    }

    return recommendations;
  }

  private identifyMissingPatterns(
    patterns: ArchitecturalPattern[],
    complexity: ComplexityMetrics
  ): PatternRecommendation[] {
    const missing: PatternRecommendation[] = [];

    // Recommend error handling patterns if missing
    const hasErrorHandling = patterns.some(p => p.type === PatternType.ERROR_HANDLING);
    if (!hasErrorHandling && complexity.cyclomaticComplexity > 5) {
      missing.push({
        type: 'adopt',
        pattern: 'Circuit Breaker Pattern',
        reason: 'Improve fault tolerance for complex workflows',
        priority: 'high',
        effort: 'medium',
        impact: 'high'
      });
    }

    return missing;
  }

  /**
   * Calculate overall pattern score
   */
  private calculateOverallScore(
    patterns: ArchitecturalPattern[],
    antiPatterns: AntiPattern[],
    complexity: ComplexityMetrics
  ): number {
    let score = 50; // Base score

    // Add points for good patterns
    for (const pattern of patterns) {
      score += pattern.confidence * 10;
    }

    // Subtract points for anti-patterns
    for (const antiPattern of antiPatterns) {
      const penalty = {
        critical: 20,
        high: 15,
        medium: 10,
        low: 5
      }[antiPattern.severity];
      score -= penalty;
    }

    // Adjust for complexity
    if (complexity.maintainabilityIndex > 70) {
      score += 10;
    } else if (complexity.maintainabilityIndex < 30) {
      score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  // Helper methods for generating descriptions and examples
  private generatePatternDescription(definition: PatternDefinition, structure: WorkflowStructure): string {
    return `${definition.name} detected in workflow with ${structure.nodes.length} nodes`;
  }

  private generateAntiPatternDescription(definition: AntiPatternDefinition, structure: WorkflowStructure): string {
    return `${definition.name} anti-pattern detected in workflow`;
  }

  private findPatternExamples(definition: PatternDefinition, structure: WorkflowStructure): string[] {
    return [`Example found in ${structure.nodes[0]?.name || 'workflow'}`];
  }

  private findAntiPatternExamples(definition: AntiPatternDefinition, structure: WorkflowStructure): string[] {
    return [`Example found in ${structure.nodes[0]?.name || 'workflow'}`];
  }
}

// Supporting interfaces
interface WorkflowStructure {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  metadata: any;
}

interface WorkflowNode {
  id: string;
  name: string;
  type: string;
  parameters: any;
  position: [number, number];
}

interface WorkflowConnection {
  source: string;
  target: string;
  type: string;
}

interface PatternDefinition {
  name: string;
  type: PatternType;
  detector: (structure: WorkflowStructure) => number;
  benefits: string[];
  tradeoffs: string[];
  applicability: string[];
}

interface AntiPatternDefinition {
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detector: (structure: WorkflowStructure) => boolean;
  impact: string;
  remediation: string[];
}