/**
 * Spec-Driven Automation - Condensed Version
 * Revolutionary natural language to specification workflow
 */

import { Router } from 'express';
import { z } from 'zod';
import { logger, loggers } from '../../utils/logger.js';
import { ErrorHandler } from '../error-handler.js';
import { GitHubSpecKitIntegration } from './github-spec-kit-integration.js';

export const AutomationSpecSchema = z.object({
  title: z.string(),
  description: z.string(),
  platform: z.enum(['sim', 'n8n', 'zapier', 'power-automate']),
  complexity: z.enum(['simple', 'medium', 'complex', 'enterprise']),
  requirements: z.array(z.object({
    id: z.string(),
    description: z.string(),
    priority: z.enum(['must', 'should', 'could']),
    type: z.enum(['functional', 'technical', 'business'])
  }))
});

export type AutomationSpec = z.infer<typeof AutomationSpecSchema>;

export interface SpecRequest {
  intent: string;
  context?: Record<string, any>;
  preferences?: Record<string, any>;
}

export interface SpecResponse {
  specification: AutomationSpec;
  confidence: number;
  reasoning: string;
  next_steps: string[];
}

export class SpecDrivenAutomation {
  private errorHandler: ErrorHandler;
  private router: Router;
  private specKit: GitHubSpecKitIntegration;
  private isInitialized = false;
  private stats = {
    specificationsGenerated: 0,
    averageConfidence: 0,
    specKitUsage: 0
  };

  constructor() {
    this.errorHandler = new ErrorHandler();
    this.router = Router();
    this.specKit = new GitHubSpecKitIntegration({
      enabled: process.env.GITHUB_SPEC_KIT_ENABLED === 'true',
      githubToken: process.env.GITHUB_TOKEN,
      repository: process.env.SPEC_KIT_REPOSITORY
    });
    this.setupRoutes();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      loggers.system('🚀 Initializing Spec-Driven Automation with GitHub Spec Kit...');
      await this.errorHandler.initialize();
      await this.specKit.initialize();
      this.isInitialized = true;
      loggers.system('🎉 Spec-Driven Automation with GitHub Spec Kit initialized');
    } catch (error) {
      loggers.error('Failed to initialize Spec-Driven Automation', error as Error);
      throw error;
    }
  }

  async generateSpecification(request: SpecRequest): Promise<SpecResponse> {
    try {
      this.stats.specificationsGenerated++;
      
      // Try GitHub Spec Kit first
      if (this.specKit.isHealthy()) {
        try {
          this.stats.specKitUsage++;
          const specKitResult = await this.specKit.generateSpecification(
            request.intent,
            request.context,
            request.preferences
          );
          
          const confidence = specKitResult.metadata.confidence;
          this.stats.averageConfidence = (this.stats.averageConfidence + confidence) / 2;
          
          return {
            specification: specKitResult.specification,
            confidence,
            reasoning: `Generated using GitHub Spec Kit methodology with ${specKitResult.tasks.length} implementation tasks`,
            next_steps: [
              'Review generated specification',
              'Execute implementation plan',
              'Monitor progress and adjust'
            ]
          };
        } catch (specKitError) {
          loggers.error('Spec Kit generation failed, falling back to manual generation', specKitError as Error);
        }
      }
      
      // Fallback to manual generation
      const intentAnalysis = await this.analyzeIntent(request.intent);
      const specification = await this.buildSpecification(intentAnalysis, request);
      const confidence = this.calculateConfidence(specification);
      
      this.stats.averageConfidence = (this.stats.averageConfidence + confidence) / 2;

      return {
        specification,
        confidence,
        reasoning: `Generated specification from natural language intent: ${request.intent}`,
        next_steps: [
          'Review generated specification',
          'Create technical implementation plan',
          'Break down into actionable tasks'
        ]
      };
    } catch (error) {
      loggers.error('Specification generation failed', error as Error);
      throw error;
    }
  }

  private async analyzeIntent(intent: string): Promise<any> {
    // Simple intent analysis - extract platform, complexity, and key concepts
    const platforms = ['sim', 'n8n', 'zapier', 'power-automate'];
    const complexities = ['simple', 'medium', 'complex', 'enterprise'];
    
    const detectedPlatform = platforms.find(p => 
      intent.toLowerCase().includes(p.toLowerCase())
    ) || 'sim';
    
    const detectedComplexity = complexities.find(c => 
      intent.toLowerCase().includes(c)
    ) || 'medium';

    return {
      platform: detectedPlatform,
      complexity: detectedComplexity,
      keywords: this.extractKeywords(intent),
      intent: intent
    };
  }

  private async buildSpecification(analysis: any, request: SpecRequest): Promise<AutomationSpec> {
    return {
      title: `Automation Workflow - ${analysis.platform.toUpperCase()}`,
      description: `Generated automation specification based on user intent: ${request.intent}`,
      platform: analysis.platform,
      complexity: analysis.complexity,
      requirements: [
        {
          id: 'req_001',
          description: 'Process user input effectively',
          priority: 'must',
          type: 'functional'
        },
        {
          id: 'req_002', 
          description: 'Provide reliable automation execution',
          priority: 'must',
          type: 'technical'
        },
        {
          id: 'req_003',
          description: 'Meet business objectives efficiently',
          priority: 'should',
          type: 'business'
        }
      ]
    };
  }

  private extractKeywords(text: string): string[] {
    return text.toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 3)
      .slice(0, 10);
  }

  private calculateConfidence(spec: AutomationSpec): number {
    // Simple confidence calculation based on completeness
    let score = 0.5; // Base score
    
    if (spec.title && spec.title.length > 10) score += 0.1;
    if (spec.description && spec.description.length > 20) score += 0.1;
    if (spec.requirements.length >= 3) score += 0.2;
    if (spec.platform) score += 0.1;
    
    return Math.min(score, 1.0);
  }

  private setupRoutes(): void {
    this.router.post('/generate', async (req, res) => {
      try {
        const request: SpecRequest = req.body;
        const response = await this.generateSpecification(request);
        res.json({ success: true, data: response });
      } catch (error) {
        res.status(500).json({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Specification generation failed'
        });
      }
    });

    this.router.get('/stats', (req, res) => {
      res.json({ success: true, data: this.stats });
    });
  }

  getRouter(): Router {
    return this.router;
  }

  isHealthy(): boolean {
    return this.isInitialized;
  }

  getStats(): any {
    return { ...this.stats };
  }

  async shutdown(): Promise<void> {
    loggers.system('🛑 Shutting down Spec-Driven Automation...');
    if (this.specKit) {
      await this.specKit.shutdown();
    }
    loggers.system('🎉 Spec-Driven Automation shutdown completed');
  }
}