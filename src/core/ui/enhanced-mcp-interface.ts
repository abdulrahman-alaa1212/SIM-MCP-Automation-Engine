/**
 * Enhanced User Interface for MCP Tools
 * Simplifies MCP interfaces and provides better error handling and user experience
 */

export interface UserFriendlyMCPInterface {
  toolName: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  requiredInputs: FieldDefinition[];
  optionalInputs: FieldDefinition[];
  outputFormat: OutputDefinition;
  examples: ExampleUsage[];
  troubleshooting: TroubleshootingGuide[];
}

export interface FieldDefinition {
  name: string;
  type: 'text' | 'json' | 'file' | 'select' | 'boolean' | 'number';
  description: string;
  placeholder?: string;
  validation: ValidationRule[];
  helpText: string;
  options?: string[]; // For select fields
}

export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  value?: any;
  message: string;
}

export interface OutputDefinition {
  format: 'json' | 'yaml' | 'text' | 'file';
  structure: Record<string, any>;
  sampleOutput: string;
}

export interface ExampleUsage {
  title: string;
  description: string;
  input: Record<string, any>;
  expectedOutput: Record<string, any>;
  useCase: string;
}

export interface TroubleshootingGuide {
  problem: string;
  symptoms: string[];
  solutions: string[];
  relatedDocs: string[];
}

export class EnhancedMCPInterface {
  private interfaces: Map<string, UserFriendlyMCPInterface> = new Map();

  constructor() {
    this.initializeInterfaces();
  }

  private initializeInterfaces(): void {
    // Enhanced interface for workflow analysis
    this.interfaces.set('analyze_automation_workflow', {
      toolName: 'Workflow Analysis',
      description: 'Analyze your automation workflow to identify patterns, issues, and opportunities for improvement',
      category: 'Analysis',
      difficulty: 'beginner',
      estimatedTime: '1-3 minutes',
      requiredInputs: [
        {
          name: 'workflow',
          type: 'json',
          description: 'Your workflow definition',
          placeholder: 'Paste your n8n/SIM.ai/Zapier workflow JSON here...',
          validation: [
            { type: 'required', message: 'Workflow is required' },
            { type: 'custom', value: 'isValidJSON', message: 'Must be valid JSON format' }
          ],
          helpText: 'Upload or paste your workflow file. Supports n8n exports, SIM.ai YAML, and Zapier configurations.'
        }
      ],
      optionalInputs: [
        {
          name: 'businessContext',
          type: 'json',
          description: 'Business context for more targeted analysis',
          placeholder: '{"domain": "e-commerce", "objectives": ["reduce manual work"]}',
          validation: [],
          helpText: 'Provide business domain, objectives, and constraints for better recommendations.'
        },
        {
          name: 'analysisDepth',
          type: 'select',
          description: 'How detailed should the analysis be?',
          validation: [],
          helpText: 'Choose analysis depth based on your needs and time available.',
          options: ['basic', 'detailed', 'comprehensive']
        }
      ],
      outputFormat: {
        format: 'json',
        structure: {
          analysis: {
            workflow: { platform: 'string', complexity: 'string', nodeCount: 'number' },
            patterns: 'array',
            recommendations: 'array',
            securityIssues: 'array'
          }
        },
        sampleOutput: `{
  "analysis": {
    "workflow": {
      "platform": "n8n",
      "complexity": "medium", 
      "nodeCount": 8
    },
    "patterns": [
      {
        "name": "Event-Driven Processing",
        "confidence": 0.85,
        "benefits": ["Scalable", "Responsive"]
      }
    ],
    "recommendations": [
      {
        "category": "Performance",
        "priority": "high",
        "description": "Add parallel processing for API calls",
        "effort": "medium"
      }
    ]
  }
}`
      },
      examples: [
        {
          title: 'E-commerce Order Processing',
          description: 'Analyze an order processing workflow for bottlenecks',
          input: {
            workflow: {
              platform: 'n8n',
              content: '{"nodes": [{"name": "Order Received", "type": "webhook"}]}'
            }
          },
          expectedOutput: {
            analysis: {
              patterns: ['Event-Driven', 'Sequential Processing'],
              recommendations: ['Add error handling', 'Implement parallel processing']
            }
          },
          useCase: 'Optimizing order processing speed and reliability'
        }
      ],
      troubleshooting: [
        {
          problem: 'Invalid workflow format error',
          symptoms: ['JSON parse errors', 'Unrecognized platform'],
          solutions: [
            'Ensure workflow is exported correctly from your platform',
            'Validate JSON format using online validators',
            'Check that all required fields are present'
          ],
          relatedDocs: ['workflow-formats.md', 'export-guide.md']
        }
      ]
    });

    // Enhanced interface for workflow transformation
    this.interfaces.set('transform_workflow_platform', {
      toolName: 'Platform Transformation',
      description: 'Convert workflows between different automation platforms (n8n ↔ SIM.ai ↔ Zapier)',
      category: 'Transformation',
      difficulty: 'intermediate',
      estimatedTime: '2-5 minutes',
      requiredInputs: [
        {
          name: 'sourceWorkflow',
          type: 'json',
          description: 'The workflow you want to convert',
          placeholder: 'Paste your source workflow...',
          validation: [
            { type: 'required', message: 'Source workflow is required' }
          ],
          helpText: 'The original workflow from your current platform. Include all configuration and connections.'
        },
        {
          name: 'targetPlatform',
          type: 'select',
          description: 'Which platform do you want to convert to?',
          validation: [
            { type: 'required', message: 'Target platform must be selected' }
          ],
          helpText: 'Choose the automation platform you want to migrate to.',
          options: ['n8n', 'sim', 'zapier', 'power-automate']
        }
      ],
      optionalInputs: [
        {
          name: 'preserveBusinessLogic',
          type: 'boolean',
          description: 'Maintain original business logic (recommended)',
          validation: [],
          helpText: 'When enabled, ensures that the core business process remains unchanged during conversion.'
        },
        {
          name: 'optimizeForTarget',
          type: 'boolean',
          description: 'Optimize for target platform capabilities',
          validation: [],
          helpText: 'Adapts the workflow to take advantage of target platform-specific features.'
        }
      ],
      outputFormat: {
        format: 'json',
        structure: {
          transformation: {
            targetWorkflow: 'string',
            mappingReport: 'object',
            confidence: 'number',
            manualSteps: 'array'
          }
        },
        sampleOutput: `{
  "transformation": {
    "targetWorkflow": "name: 'Converted Workflow'\\nblocks: [...]",
    "mappingReport": {
      "directMappings": 8,
      "approximateMappings": 2,
      "unmappedComponents": 1
    },
    "confidence": 0.87,
    "manualSteps": ["Review custom function logic", "Test API connections"]
  }
}`
      },
      examples: [
        {
          title: 'n8n to SIM.ai Migration',
          description: 'Convert an n8n workflow to SIM.ai format',
          input: {
            sourceWorkflow: { platform: 'n8n', content: '...' },
            targetPlatform: 'sim'
          },
          expectedOutput: {
            targetWorkflow: 'SIM.ai YAML format',
            confidence: 0.85
          },
          useCase: 'Migrating from n8n to SIM.ai for better scaling'
        }
      ],
      troubleshooting: [
        {
          problem: 'Low transformation confidence',
          symptoms: ['Confidence < 0.7', 'Many unmapped components'],
          solutions: [
            'Review unmapped components list',
            'Consider manual implementation for complex logic',
            'Use platform-specific alternatives suggested in the report'
          ],
          relatedDocs: ['platform-differences.md', 'manual-migration.md']
        }
      ]
    });

    // Enhanced interface for methodology consultation
    this.interfaces.set('consult_automation_methodology', {
      toolName: 'Expert Consultation',
      description: 'Get expert advice on automation best practices, patterns, and methodologies',
      category: 'Consultation',
      difficulty: 'beginner',
      estimatedTime: '30 seconds - 2 minutes',
      requiredInputs: [
        {
          name: 'query',
          type: 'text',
          description: 'What would you like expert advice on?',
          placeholder: 'e.g., "How to handle errors in API workflows?" or "Best practices for e-commerce automation"',
          validation: [
            { type: 'required', message: 'Query is required' },
            { type: 'minLength', value: 10, message: 'Please provide more details (at least 10 characters)' }
          ],
          helpText: 'Describe your automation challenge, question, or area where you need guidance.'
        }
      ],
      optionalInputs: [
        {
          name: 'domain',
          type: 'select',
          description: 'Which area does your question relate to?',
          validation: [],
          helpText: 'Helps provide more targeted advice based on the specific domain.',
          options: ['methodologies', 'architecture', 'best-practices', 'patterns', 'scalability', 'security']
        },
        {
          name: 'currentPlatform',
          type: 'select',
          description: 'Which platform are you currently using?',
          validation: [],
          helpText: 'Provides platform-specific recommendations.',
          options: ['n8n', 'sim', 'zapier', 'power-automate', 'custom', 'evaluating']
        }
      ],
      outputFormat: {
        format: 'json',
        structure: {
          consultation: {
            recommendations: 'array',
            bestPractices: 'array',
            examples: 'array',
            resources: 'array'
          }
        },
        sampleOutput: `{
  "consultation": {
    "recommendations": [
      {
        "title": "Implement Circuit Breaker Pattern",
        "description": "Add resilience to external API calls",
        "applicability": 0.9,
        "implementation": "Use retry logic with exponential backoff"
      }
    ],
    "bestPractices": [
      "Always validate input data",
      "Log all external API calls",
      "Implement proper error handling"
    ],
    "examples": [...],
    "resources": [...]
  }
}`
      },
      examples: [
        {
          title: 'Error Handling Best Practices',
          description: 'Getting advice on robust error handling',
          input: {
            query: 'How should I handle API failures in my workflow?'
          },
          expectedOutput: {
            recommendations: ['Circuit breaker pattern', 'Retry with backoff', 'Dead letter queues'],
            bestPractices: ['Log all errors', 'Graceful degradation', 'User notifications']
          },
          useCase: 'Building resilient automation workflows'
        }
      ],
      troubleshooting: [
        {
          problem: 'Generic or irrelevant advice',
          symptoms: ['Recommendations don\'t match use case', 'Too generic suggestions'],
          solutions: [
            'Provide more specific context in your query',
            'Include your business domain and constraints',
            'Mention your current approach and specific challenges'
          ],
          relatedDocs: ['query-tips.md', 'consultation-guide.md']
        }
      ]
    });
  }

  /**
   * Get user-friendly interface for a tool
   */
  getInterface(toolName: string): UserFriendlyMCPInterface | null {
    return this.interfaces.get(toolName) || null;
  }

  /**
   * Get all available interfaces
   */
  getAllInterfaces(): UserFriendlyMCPInterface[] {
    return Array.from(this.interfaces.values());
  }

  /**
   * Get interfaces by category
   */
  getInterfacesByCategory(category: string): UserFriendlyMCPInterface[] {
    return Array.from(this.interfaces.values()).filter(
      iface => iface.category.toLowerCase() === category.toLowerCase()
    );
  }

  /**
   * Get interfaces by difficulty level
   */
  getInterfacesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): UserFriendlyMCPInterface[] {
    return Array.from(this.interfaces.values()).filter(
      iface => iface.difficulty === difficulty
    );
  }

  /**
   * Validate input according to interface definition
   */
  validateInput(toolName: string, input: Record<string, any>): ValidationResult {
    const iface = this.interfaces.get(toolName);
    if (!iface) {
      return { valid: false, errors: [`Tool ${toolName} not found`] };
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate required inputs
    for (const field of iface.requiredInputs) {
      if (!input[field.name]) {
        errors.push(`${field.name} is required`);
        continue;
      }

      const fieldErrors = this.validateField(field, input[field.name]);
      errors.push(...fieldErrors);
    }

    // Validate optional inputs if provided
    for (const field of iface.optionalInputs) {
      if (input[field.name]) {
        const fieldErrors = this.validateField(field, input[field.name]);
        errors.push(...fieldErrors);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  private validateField(field: FieldDefinition, value: any): string[] {
    const errors: string[] = [];

    for (const rule of field.validation) {
      switch (rule.type) {
        case 'required':
          if (!value) {
            errors.push(rule.message);
          }
          break;
        case 'minLength':
          if (typeof value === 'string' && value.length < rule.value) {
            errors.push(rule.message);
          }
          break;
        case 'maxLength':
          if (typeof value === 'string' && value.length > rule.value) {
            errors.push(rule.message);
          }
          break;
        case 'pattern':
          if (typeof value === 'string' && !new RegExp(rule.value).test(value)) {
            errors.push(rule.message);
          }
          break;
        case 'custom':
          // Custom validation would be implemented based on rule.value
          if (rule.value === 'isValidJSON' && typeof value === 'string') {
            try {
              JSON.parse(value);
            } catch {
              errors.push(rule.message);
            }
          }
          break;
      }
    }

    return errors;
  }

  /**
   * Generate user-friendly error messages
   */
  generateHelpfulError(toolName: string, error: any): UserFriendlyError {
    const iface = this.interfaces.get(toolName);
    
    return {
      title: 'Something went wrong',
      message: this.simplifyErrorMessage(error.message || error.toString()),
      suggestions: this.getSuggestions(toolName, error),
      troubleshooting: iface?.troubleshooting || [],
      canRetry: true,
      supportContact: {
        docs: '/docs',
        community: '/community',
        support: 'support@sim-mcp.com'
      }
    };
  }

  private simplifyErrorMessage(errorMessage: string): string {
    // Convert technical errors to user-friendly messages
    const errorMappings: Record<string, string> = {
      'JSON.parse': 'The workflow format appears to be invalid. Please check that it\'s properly formatted JSON.',
      'required': 'Some required information is missing. Please fill in all required fields.',
      'ECONNREFUSED': 'Unable to connect to external services. Please check your internet connection.',
      'timeout': 'The operation took too long to complete. Please try again or use a simpler workflow.',
      'TOOL_NOT_FOUND': 'The requested feature is not available. Please check the tool name or try a different approach.'
    };

    for (const [pattern, message] of Object.entries(errorMappings)) {
      if (errorMessage.includes(pattern)) {
        return message;
      }
    }

    return 'An unexpected error occurred. Our team has been notified and will investigate.';
  }

  private getSuggestions(toolName: string, error: any): string[] {
    const suggestions: string[] = [];
    const errorMessage = error.message || error.toString();

    if (errorMessage.includes('JSON')) {
      suggestions.push('Validate your JSON using an online JSON validator');
      suggestions.push('Check for missing commas or brackets in your workflow');
      suggestions.push('Try re-exporting your workflow from the original platform');
    }

    if (errorMessage.includes('required') || errorMessage.includes('missing')) {
      suggestions.push('Review all required fields and ensure they are filled');
      suggestions.push('Check the examples for proper input format');
    }

    if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
      suggestions.push('Check your internet connection');
      suggestions.push('Try again in a few moments');
      suggestions.push('Consider breaking large workflows into smaller parts');
    }

    if (suggestions.length === 0) {
      suggestions.push('Try the operation again');
      suggestions.push('Check the documentation for examples');
      suggestions.push('Contact support if the issue persists');
    }

    return suggestions;
  }
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface UserFriendlyError {
  title: string;
  message: string;
  suggestions: string[];
  troubleshooting: TroubleshootingGuide[];
  canRetry: boolean;
  supportContact: {
    docs: string;
    community: string;
    support: string;
  };
}