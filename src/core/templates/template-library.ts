/**
 * Template Library
 * Provides workflow templates and automation patterns
 */

import { logger, loggers } from '../../utils/logger.js';

export type Platform = 'sim' | 'n8n' | 'zapier' | 'power-automate' | 'generic';
export type ComplexityLevel = 'simple' | 'medium' | 'complex';
export type PatternType = 'architectural' | 'integration' | 'behavioral' | 'security';

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  platform: Platform;
  complexity: ComplexityLevel;
  tags: string[];
  template: string;
  variables: TemplateVariable[];
  metadata: TemplateMetadata;
  bestPractices: BestPractice[];
  validationRules: ValidationRule[];
}

export interface TemplateVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  defaultValue?: any;
  examples?: any[];
}

export interface AutomationPattern {
  id: string;
  name: string;
  type: PatternType;
  description: string;
  applicability: string[];
  structure: PatternStructure;
  benefits: string[];
  tradeoffs: string[];
  examples: PatternExample[];
  detectionRules: DetectionRule[];
  implementationGuide: ImplementationStep[];
}

export interface PatternStructure {
  components: PatternComponent[];
  relationships: PatternRelationship[];
  constraints: PatternConstraint[];
}

export interface DetectionRule {
  condition: string;
  weight: number;
  description: string;
}

export interface RecognitionResult {
  pattern: AutomationPattern;
  confidence: number;
  matches: PatternMatch[];
  suggestions: string[];
}

export interface GenerationOptions {
  includeComments?: boolean;
  optimizeForPlatform?: boolean;
  validateSyntax?: boolean;
}

/**
 * Template Library class for managing workflow templates and patterns
 */
export class TemplateLibrary {
  private templates: Map<string, WorkflowTemplate> = new Map();
  private patterns: Map<string, AutomationPattern> = new Map();
  private templateGenerator: TemplateGenerator;
  private patternRecognizer: PatternRecognizer;
  private isInitialized = false;

  constructor() {
    this.templateGenerator = new TemplateGenerator();
    this.patternRecognizer = new PatternRecognizer();
  }

  /**
   * Initialize the template library
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      loggers.system('Template Library already initialized');
      return;
    }

    try {
      loggers.system('Initializing Template Library...');

      // Load built-in templates
      await this.loadBuiltInTemplates();
      loggers.system('✅ Built-in templates loaded');

      // Load automation patterns
      await this.loadAutomationPatterns();
      loggers.system('✅ Automation patterns loaded');

      // Initialize sub-components
      await this.templateGenerator.initialize();
      await this.patternRecognizer.initialize(this.patterns);
      loggers.system('✅ Sub-components initialized');

      this.isInitialized = true;
      loggers.system('🎉 Template Library initialization completed');

    } catch (error) {
      loggers.error('Failed to initialize Template Library', error as Error);
      throw error;
    }
  }

  /**
   * Get template by ID
   */
  getTemplate(id: string): WorkflowTemplate | undefined {
    return this.templates.get(id);
  }

  /**
   * Get templates by category
   */
  getTemplatesByCategory(category: string): WorkflowTemplate[] {
    return Array.from(this.templates.values()).filter(t => t.category === category);
  }

  /**
   * Get templates by platform
   */
  getTemplatesByPlatform(platform: Platform): WorkflowTemplate[] {
    return Array.from(this.templates.values()).filter(t => t.platform === platform);
  }

  /**
   * Search templates by tags
   */
  searchTemplatesByTags(tags: string[]): WorkflowTemplate[] {
    return Array.from(this.templates.values()).filter(template =>
      tags.some(tag => template.tags.includes(tag))
    );
  }

  /**
   * Get pattern by ID
   */
  getPattern(id: string): AutomationPattern | undefined {
    return this.patterns.get(id);
  }

  /**
   * Get patterns by type
   */
  getPatternsByType(type: PatternType): AutomationPattern[] {
    return Array.from(this.patterns.values()).filter(p => p.type === type);
  }

  /**
   * Generate workflow from template
   */
  async generateWorkflow(templateId: string, variables: Record<string, any>, options?: GenerationOptions): Promise<string> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template '${templateId}' not found`);
    }

    return this.templateGenerator.generate(template, variables);
  }

  /**
   * Recognize patterns in workflow
   */
  async recognizePatterns(workflowContent: string, platform: Platform): Promise<RecognitionResult[]> {
    return this.patternRecognizer.recognize(workflowContent, platform);
  }

  /**
   * Load built-in workflow templates
   */
  private async loadBuiltInTemplates(): Promise<void> {
    const templates: WorkflowTemplate[] = [
      {
        id: 'sim_chat_agent',
        name: 'AI Chat Agent',
        description: 'Basic conversational AI workflow with starter, agent, and response blocks',
        category: 'chat',
        platform: 'sim',
        complexity: 'simple',
        tags: ['ai', 'chat', 'conversation', 'agent'],
        template: `
name: "{{workflowName}}"
version: "1.0"
blocks:
  - name: "start"
    type: "starter"
    config:
      trigger: "{{triggerType}}"
  - name: "chat_agent"
    type: "agent"
    config:
      model: "{{aiModel}}"
      prompt: "{{systemPrompt}}"
      temperature: {{temperature}}
  - name: "response"
    type: "response"
    config:
      format: "{{responseFormat}}"
connections:
  - from: "start"
    to: "chat_agent"
  - from: "chat_agent"
    to: "response"
        `,
        variables: [
          { name: 'workflowName', type: 'string', description: 'Name of the workflow', required: true, examples: ['Customer Support Bot', 'FAQ Assistant'] },
          { name: 'triggerType', type: 'string', description: 'How the workflow is triggered', required: true, defaultValue: 'webhook', examples: ['webhook', 'schedule', 'manual'] },
          { name: 'aiModel', type: 'string', description: 'AI model to use', required: true, defaultValue: 'gpt-4', examples: ['gpt-4', 'gpt-3.5-turbo', 'claude-3'] },
          { name: 'systemPrompt', type: 'string', description: 'System prompt for the AI', required: true, examples: ['You are a helpful customer support agent', 'You are an expert FAQ assistant'] },
          { name: 'temperature', type: 'number', description: 'AI creativity level', required: false, defaultValue: 0.7, examples: [0.1, 0.5, 0.9] },
          { name: 'responseFormat', type: 'string', description: 'Response format', required: false, defaultValue: 'json', examples: ['json', 'text', 'markdown'] }
        ],
        metadata: {
          author: 'SIM-MCP Team',
          version: '1.0.0',
          created: new Date('2024-01-01'),
          lastUpdated: new Date(),
          usageCount: 0,
          rating: 4.8,
          documentation: 'https://docs.sim.ai/templates/chat-agent'
        },
        bestPractices: [
          { category: 'performance', description: 'Use appropriate temperature settings for your use case', priority: 'medium' },
          { category: 'security', description: 'Validate and sanitize user inputs', priority: 'high' },
          { category: 'reliability', description: 'Implement error handling for AI model failures', priority: 'high' }
        ],
        validationRules: [
          { field: 'aiModel', rule: 'required', message: 'AI model must be specified' },
          { field: 'temperature', rule: 'range:0-2', message: 'Temperature must be between 0 and 2' }
        ]
      },
      {
        id: 'sim_api_integration',
        name: 'API Integration Workflow',
        description: 'Standard API integration with authentication, request processing, and response handling',
        category: 'api',
        platform: 'sim',
        complexity: 'medium',
        tags: ['api', 'integration', 'http', 'rest'],
        template: `
name: "{{workflowName}}"
version: "1.0"
blocks:
  - name: "start"
    type: "starter"
    config:
      trigger: "{{triggerType}}"
  - name: "auth"
    type: "auth"
    config:
      type: "{{authType}}"
      credentials: "{{credentials}}"
  - name: "api_call"
    type: "api"
    config:
      method: "{{httpMethod}}"
      url: "{{apiUrl}}"
      headers: {{headers}}
      body: {{requestBody}}
  - name: "process_response"
    type: "transform"
    config:
      script: "{{processingScript}}"
  - name: "response"
    type: "response"
    config:
      format: "json"
connections:
  - from: "start"
    to: "auth"
  - from: "auth"
    to: "api_call"
  - from: "api_call"
    to: "process_response"
  - from: "process_response"
    to: "response"
        `,
        variables: [
          { name: 'workflowName', type: 'string', description: 'Name of the API integration workflow', required: true },
          { name: 'triggerType', type: 'string', description: 'Trigger type', required: true, defaultValue: 'webhook' },
          { name: 'authType', type: 'string', description: 'Authentication method', required: true, examples: ['bearer', 'basic', 'oauth2', 'api-key'] },
          { name: 'credentials', type: 'string', description: 'Authentication credentials reference', required: true },
          { name: 'httpMethod', type: 'string', description: 'HTTP method', required: true, defaultValue: 'GET', examples: ['GET', 'POST', 'PUT', 'DELETE'] },
          { name: 'apiUrl', type: 'string', description: 'API endpoint URL', required: true },
          { name: 'headers', type: 'object', description: 'HTTP headers', required: false, defaultValue: {} },
          { name: 'requestBody', type: 'object', description: 'Request body for POST/PUT', required: false },
          { name: 'processingScript', type: 'string', description: 'Response processing logic', required: false }
        ],
        metadata: {
          author: 'SIM-MCP Team',
          version: '1.0.0',
          created: new Date('2024-01-01'),
          lastUpdated: new Date(),
          usageCount: 0,
          rating: 4.6,
          documentation: 'https://docs.sim.ai/templates/api-integration'
        },
        bestPractices: [
          { category: 'security', description: 'Store credentials securely using environment variables', priority: 'critical' },
          { category: 'reliability', description: 'Implement retry logic for failed API calls', priority: 'high' },
          { category: 'performance', description: 'Use appropriate timeout settings', priority: 'medium' }
        ],
        validationRules: [
          { field: 'apiUrl', rule: 'url', message: 'Must be a valid URL' },
          { field: 'httpMethod', rule: 'enum:GET,POST,PUT,DELETE,PATCH', message: 'Must be a valid HTTP method' }
        ]
      }
    ];

    // Store templates
    for (const template of templates) {
      this.templates.set(template.id, template);
    }

    loggers.system(`Loaded ${templates.length} built-in templates`);
  }

  /**
   * Load automation patterns
   */
  private async loadAutomationPatterns(): Promise<void> {
    const patterns: AutomationPattern[] = [
      {
        id: 'event_driven_architecture',
        name: 'Event-Driven Architecture',
        type: 'architectural',
        description: 'Workflows triggered by external events with loose coupling between components',
        applicability: ['real-time processing', 'microservices', 'scalable systems'],
        structure: {
          components: [
            { name: 'Event Producer', type: 'trigger', description: 'Generates events' },
            { name: 'Event Router', type: 'processor', description: 'Routes events to handlers' },
            { name: 'Event Handler', type: 'processor', description: 'Processes specific events' },
            { name: 'Event Store', type: 'storage', description: 'Stores event history' }
          ],
          relationships: [
            { from: 'Event Producer', to: 'Event Router', type: 'publishes' },
            { from: 'Event Router', to: 'Event Handler', type: 'routes' },
            { from: 'Event Handler', to: 'Event Store', type: 'stores' }
          ],
          constraints: [
            { type: 'ordering', description: 'Events must be processed in order' },
            { type: 'idempotency', description: 'Event handlers must be idempotent' }
          ]
        },
        benefits: ['Scalability', 'Loose coupling', 'Real-time processing', 'Fault tolerance'],
        tradeoffs: ['Complexity', 'Eventual consistency', 'Debugging difficulty'],
        examples: [
          { name: 'Order Processing', description: 'E-commerce order workflow with payment, inventory, and shipping events' },
          { name: 'User Registration', description: 'Multi-step user onboarding with email verification and profile setup' }
        ],
        detectionRules: [
          { condition: 'has_webhook_trigger', weight: 0.3, description: 'Workflow starts with webhook or event trigger' },
          { condition: 'multiple_parallel_branches', weight: 0.2, description: 'Multiple parallel processing branches' },
          { condition: 'async_processing', weight: 0.3, description: 'Asynchronous processing patterns' },
          { condition: 'event_storage', weight: 0.2, description: 'Event logging or storage components' }
        ],
        implementationGuide: [
          { step: 1, title: 'Define Events', description: 'Identify and define event types and schemas' },
          { step: 2, title: 'Setup Event Router', description: 'Implement event routing logic' },
          { step: 3, title: 'Create Handlers', description: 'Implement event-specific handlers' },
          { step: 4, title: 'Add Monitoring', description: 'Implement event tracking and monitoring' }
        ]
      }
    ];

    // Store patterns
    for (const pattern of patterns) {
      this.patterns.set(pattern.id, pattern);
    }

    loggers.system(`Loaded ${patterns.length} automation patterns`);
  }

  /**
   * Get all templates
   */
  getAllTemplates(): WorkflowTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get all patterns
   */
  getAllPatterns(): AutomationPattern[] {
    return Array.from(this.patterns.values());
  }

  /**
   * Get library statistics
   */
  getStats(): any {
    return {
      initialized: this.isInitialized,
      templateCount: this.templates.size,
      patternCount: this.patterns.size,
      templatesByCategory: this.getTemplatesByCategory(),
      patternsByType: this.getPatternsByType()
    };
  }

  private getTemplatesByCategory(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const template of this.templates.values()) {
      counts[template.category] = (counts[template.category] || 0) + 1;
    }
    return counts;
  }

  private getPatternsByType(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const pattern of this.patterns.values()) {
      counts[pattern.type] = (counts[pattern.type] || 0) + 1;
    }
    return counts;
  }

  /**
   * Check if library is healthy
   */
  isHealthy(): boolean {
    return this.isInitialized && this.templates.size > 0 && this.patterns.size > 0;
  }
}

// Additional interfaces
interface TemplateMetadata {
  author: string;
  version: string;
  created: Date;
  lastUpdated: Date;
  usageCount: number;
  rating: number;
  documentation?: string;
}

interface BestPractice {
  category: 'performance' | 'security' | 'reliability' | 'maintainability';
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

interface ValidationRule {
  field: string;
  rule: string;
  message: string;
}

interface PatternComponent {
  name: string;
  type: string;
  description: string;
}

interface PatternRelationship {
  from: string;
  to: string;
  type: string;
}

interface PatternConstraint {
  type: string;
  description: string;
}

interface PatternExample {
  name: string;
  description: string;
}

interface PatternMatch {
  rule: DetectionRule;
  matched: boolean;
  confidence: number;
}

interface ImplementationStep {
  step: number;
  title: string;
  description: string;
}

/**
 * Template Generator
 */
class TemplateGenerator {
  async initialize(): Promise<void> {
    // Initialize template generation logic
  }

  async generate(template: WorkflowTemplate, variables: Record<string, any>): Promise<string> {
    let result = template.template;
    
    // Replace template variables
    for (const variable of template.variables) {
      const value = variables[variable.name] || variable.defaultValue;
      if (value !== undefined) {
        const pattern = new RegExp(`{{${variable.name}}}`, 'g');
        result = result.replace(pattern, String(value));
      }
    }
    
    return result;
  }
}

/**
 * Pattern Recognition Engine
 */
class PatternRecognizer {
  private patterns: Map<string, AutomationPattern> = new Map();

  async initialize(patterns: Map<string, AutomationPattern>): Promise<void> {
    this.patterns = patterns;
  }

  async recognize(workflowContent: string, platform: Platform): Promise<RecognitionResult[]> {
    const results: RecognitionResult[] = [];

    for (const pattern of this.patterns.values()) {
      const matches = this.evaluatePattern(workflowContent, pattern, platform);
      const confidence = this.calculateConfidence(matches);

      if (confidence > 0.3) {
        results.push({
          pattern,
          confidence,
          matches,
          suggestions: this.generateSuggestions(pattern, matches)
        });
      }
    }

    return results.sort((a, b) => b.confidence - a.confidence);
  }

  private evaluatePattern(content: string, pattern: AutomationPattern, platform: Platform): PatternMatch[] {
    const matches: PatternMatch[] = [];
    const contentLower = content.toLowerCase();

    for (const rule of pattern.detectionRules) {
      const matched = this.evaluateRule(rule, contentLower, platform);
      matches.push({
        rule,
        matched,
        confidence: matched ? rule.weight : 0
      });
    }

    return matches;
  }

  private evaluateRule(rule: DetectionRule, content: string, platform: Platform): boolean {
    switch (rule.condition) {
      case 'has_webhook_trigger':
        return content.includes('webhook') || content.includes('trigger');
      case 'multiple_parallel_branches':
        return content.includes('parallel') || (content.match(/branch/g) || []).length > 1;
      case 'async_processing':
        return content.includes('async') || content.includes('queue') || content.includes('background');
      case 'event_storage':
        return content.includes('store') || content.includes('log') || content.includes('history');
      default:
        return false;
    }
  }

  private calculateConfidence(matches: PatternMatch[]): number {
    const totalWeight = matches.reduce((sum, match) => sum + match.rule.weight, 0);
    const matchedWeight = matches.filter(m => m.matched).reduce((sum, match) => sum + match.rule.weight, 0);
    return totalWeight > 0 ? matchedWeight / totalWeight : 0;
  }

  private generateSuggestions(pattern: AutomationPattern, matches: PatternMatch[]): string[] {
    const suggestions: string[] = [];
    const unmatchedRules = matches.filter(m => !m.matched);

    for (const match of unmatchedRules) {
      suggestions.push(`Consider adding ${match.rule.description.toLowerCase()}`);
    }

    return suggestions;
  }
}