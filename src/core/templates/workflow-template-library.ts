/**
 * Comprehensive Workflow Template Library
 * Pre-built automation templates and examples for common use cases
 */

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  platform: 'n8n' | 'sim' | 'zapier' | 'multi-platform';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedSetupTime: string;
  tags: string[];
  businessValue: string;
  template: any;
  configurationSteps: ConfigurationStep[];
  requiredServices: RequiredService[];
  variations: TemplateVariation[];
}

export interface ConfigurationStep {
  step: number;
  title: string;
  description: string;
  type: 'setup' | 'configuration' | 'testing' | 'deployment';
  details: string[];
  tips?: string[];
}

export interface RequiredService {
  name: string;
  type: 'api' | 'database' | 'notification' | 'storage';
  required: boolean;
  freeOption: boolean;
  setupGuide: string;
}

export interface TemplateVariation {
  name: string;
  description: string;
  modifications: string[];
  useCase: string;
}

export class WorkflowTemplateLibrary {
  private templates: Map<string, WorkflowTemplate> = new Map();

  constructor() {
    this.initializeTemplates();
  }

  private initializeTemplates(): void {
    // E-commerce Order Processing Template
    this.templates.set('ecommerce-order-processing', {
      id: 'ecommerce-order-processing',
      name: 'E-commerce Order Processing',
      description: 'Complete order processing workflow from webhook to fulfillment',
      category: 'E-commerce',
      platform: 'multi-platform',
      difficulty: 'intermediate',
      estimatedSetupTime: '2-3 hours',
      tags: ['orders', 'inventory', 'payment', 'notifications'],
      businessValue: 'Automate 90% of order processing, reduce errors by 85%, save 20+ hours/week',
      template: {
        n8n: {
          nodes: [
            {
              name: 'Order Webhook',
              type: 'n8n-nodes-base.webhook',
              parameters: { httpMethod: 'POST', path: 'new-order' }
            },
            {
              name: 'Validate Order',
              type: 'n8n-nodes-base.function',
              parameters: {
                functionCode: `
                  const order = items[0].json;
                  if (!order.customerId || !order.items) {
                    throw new Error('Invalid order data');
                  }
                  return items;
                `
              }
            },
            {
              name: 'Check Inventory',
              type: 'n8n-nodes-base.httpRequest',
              parameters: {
                url: '{{process.env.INVENTORY_API}}/check',
                method: 'POST'
              }
            },
            {
              name: 'Process Payment',
              type: 'n8n-nodes-base.httpRequest',
              parameters: {
                url: '{{process.env.PAYMENT_API}}/charge',
                method: 'POST'
              }
            }
          ]
        },
        sim: `
name: "E-commerce Order Processing"
version: "1.0"
triggers:
  - name: "order_webhook"
    type: "webhook"
    config:
      method: "POST"
      path: "/new-order"
blocks:
  - name: "validate_order"
    type: "function"
    config:
      script: "validateOrderData(input)"
  - name: "check_inventory"
    type: "http_request"
    config:
      url: "{{env.INVENTORY_API}}/check"
  - name: "process_payment"
    type: "http_request"
    config:
      url: "{{env.PAYMENT_API}}/charge"
        `
      },
      configurationSteps: [
        {
          step: 1,
          title: 'Setup Webhook Endpoint',
          description: 'Configure your e-commerce platform to send orders to this webhook',
          type: 'setup',
          details: [
            'Copy the webhook URL from your automation platform',
            'Add webhook in your e-commerce admin panel',
            'Configure to trigger on new orders'
          ]
        },
        {
          step: 2,
          title: 'Configure API Endpoints',
          description: 'Set up connections to inventory and payment systems',
          type: 'configuration',
          details: [
            'Add inventory management API credentials',
            'Configure payment processor API keys',
            'Test API connections'
          ]
        }
      ],
      requiredServices: [
        {
          name: 'E-commerce Platform',
          type: 'api',
          required: true,
          freeOption: false,
          setupGuide: 'Connect your Shopify, WooCommerce, or other platform'
        },
        {
          name: 'Payment Processor',
          type: 'api',
          required: true,
          freeOption: false,
          setupGuide: 'Stripe, PayPal, or similar payment gateway'
        }
      ],
      variations: [
        {
          name: 'Subscription Orders',
          description: 'Handle recurring subscription payments',
          modifications: ['Add subscription validation', 'Schedule recurring charges'],
          useCase: 'SaaS or subscription box businesses'
        }
      ]
    });

    // Customer Support Automation
    this.templates.set('customer-support-automation', {
      id: 'customer-support-automation',
      name: 'Customer Support Automation',
      description: 'Automate ticket creation, routing, and initial responses',
      category: 'Customer Service',
      platform: 'multi-platform',
      difficulty: 'beginner',
      estimatedSetupTime: '1-2 hours',
      tags: ['support', 'tickets', 'routing', 'responses'],
      businessValue: 'Reduce response time by 60%, handle 3x more tickets, improve satisfaction',
      template: {
        zapier: {
          triggers: [
            {
              app: 'Email Parser',
              event: 'New Email',
              config: { filter: 'support@company.com' }
            }
          ],
          actions: [
            {
              app: 'Zendesk',
              event: 'Create Ticket',
              config: { 
                subject: '{{trigger.subject}}',
                priority: 'normal'
              }
            },
            {
              app: 'Slack',
              event: 'Send Message',
              config: {
                channel: '#support',
                message: 'New ticket: {{steps.create_ticket.url}}'
              }
            }
          ]
        },
        n8n: {
          nodes: [
            {
              name: 'Email Trigger',
              type: 'n8n-nodes-base.emailReadImap'
            },
            {
              name: 'Create Ticket',
              type: 'n8n-nodes-base.zendesk'
            },
            {
              name: 'Notify Team',
              type: 'n8n-nodes-base.slack'
            }
          ]
        }
      },
      configurationSteps: [
        {
          step: 1,
          title: 'Connect Email',
          description: 'Set up email monitoring for support requests',
          type: 'setup',
          details: ['Configure IMAP access', 'Set email filters', 'Test email parsing']
        }
      ],
      requiredServices: [
        {
          name: 'Support Platform',
          type: 'api',
          required: true,
          freeOption: true,
          setupGuide: 'Zendesk, Freshdesk, or similar ticketing system'
        }
      ],
      variations: []
    });

    // Lead Generation & Nurturing
    this.templates.set('lead-generation-nurturing', {
      id: 'lead-generation-nurturing',
      name: 'Lead Generation & Nurturing',
      description: 'Capture leads from multiple sources and automate follow-up sequences',
      category: 'Marketing',
      platform: 'multi-platform',
      difficulty: 'intermediate',
      estimatedSetupTime: '3-4 hours',
      tags: ['leads', 'crm', 'email', 'nurturing', 'scoring'],
      businessValue: 'Increase conversion by 40%, automate 80% of lead nurturing, scale outreach',
      template: {
        sim: `
name: "Lead Generation & Nurturing"
version: "1.0"
triggers:
  - name: "form_submission"
    type: "webhook"
    config:
      method: "POST"
      path: "/lead-capture"
blocks:
  - name: "enrich_lead"
    type: "http_request"
    config:
      url: "{{env.ENRICHMENT_API}}/enrich"
      method: "POST"
  - name: "score_lead"
    type: "function"
    config:
      script: "calculateLeadScore(input)"
  - name: "add_to_crm"
    type: "http_request"
    config:
      url: "{{env.CRM_API}}/contacts"
  - name: "start_sequence"
    type: "http_request"
    config:
      url: "{{env.EMAIL_API}}/sequences/start"
        `
      },
      configurationSteps: [
        {
          step: 1,
          title: 'Setup Lead Capture',
          description: 'Configure forms and landing pages to send leads',
          type: 'setup',
          details: ['Add webhook to forms', 'Configure landing page tracking']
        }
      ],
      requiredServices: [
        {
          name: 'CRM System',
          type: 'api',
          required: true,
          freeOption: true,
          setupGuide: 'HubSpot, Salesforce, or Pipedrive integration'
        }
      ],
      variations: []
    });

    // Data Backup & Sync
    this.templates.set('data-backup-sync', {
      id: 'data-backup-sync',
      name: 'Data Backup & Synchronization',
      description: 'Automated backup and sync between different systems',
      category: 'Data Management',
      platform: 'n8n',
      difficulty: 'advanced',
      estimatedSetupTime: '4-6 hours',
      tags: ['backup', 'sync', 'data', 'scheduling'],
      businessValue: 'Prevent data loss, ensure consistency, reduce manual work by 95%',
      template: {
        n8n: {
          nodes: [
            {
              name: 'Schedule Backup',
              type: 'n8n-nodes-base.scheduleTrigger',
              parameters: { rule: { interval: [{ field: 'hours', value: 24 }] } }
            },
            {
              name: 'Export Data',
              type: 'n8n-nodes-base.httpRequest',
              parameters: { url: '{{process.env.SOURCE_API}}/export' }
            },
            {
              name: 'Transform Data',
              type: 'n8n-nodes-base.function'
            },
            {
              name: 'Upload Backup',
              type: 'n8n-nodes-base.aws'
            }
          ]
        }
      },
      configurationSteps: [
        {
          step: 1,
          title: 'Configure Schedule',
          description: 'Set backup frequency and timing',
          type: 'configuration',
          details: ['Choose backup frequency', 'Set optimal timing', 'Configure retention']
        }
      ],
      requiredServices: [
        {
          name: 'Cloud Storage',
          type: 'storage',
          required: true,
          freeOption: true,
          setupGuide: 'AWS S3, Google Cloud, or Dropbox'
        }
      ],
      variations: []
    });

    // Social Media Management
    this.templates.set('social-media-management', {
      id: 'social-media-management',
      name: 'Social Media Management',
      description: 'Schedule posts, monitor mentions, and engage with audience',
      category: 'Marketing',
      platform: 'zapier',
      difficulty: 'beginner',
      estimatedSetupTime: '1-2 hours',
      tags: ['social', 'posting', 'monitoring', 'engagement'],
      businessValue: 'Save 10+ hours/week, increase engagement by 30%, never miss mentions',
      template: {
        zapier: {
          triggers: [
            { app: 'RSS', event: 'New Item in Feed' }
          ],
          actions: [
            { app: 'Buffer', event: 'Create Post' },
            { app: 'Twitter', event: 'Create Tweet' }
          ]
        }
      },
      configurationSteps: [
        {
          step: 1,
          title: 'Connect Social Accounts',
          description: 'Link your social media platforms',
          type: 'setup',
          details: ['Authorize social accounts', 'Set posting permissions']
        }
      ],
      requiredServices: [
        {
          name: 'Social Media Accounts',
          type: 'api',
          required: true,
          freeOption: true,
          setupGuide: 'Twitter, LinkedIn, Facebook business accounts'
        }
      ],
      variations: []
    });
  }

  /**
   * Get all templates
   */
  getAllTemplates(): WorkflowTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get templates by category
   */
  getTemplatesByCategory(category: string): WorkflowTemplate[] {
    return Array.from(this.templates.values()).filter(
      template => template.category.toLowerCase() === category.toLowerCase()
    );
  }

  /**
   * Get templates by difficulty
   */
  getTemplatesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): WorkflowTemplate[] {
    return Array.from(this.templates.values()).filter(
      template => template.difficulty === difficulty
    );
  }

  /**
   * Get templates by platform
   */
  getTemplatesByPlatform(platform: string): WorkflowTemplate[] {
    return Array.from(this.templates.values()).filter(
      template => template.platform === platform || template.platform === 'multi-platform'
    );
  }

  /**
   * Search templates by tags or keywords
   */
  searchTemplates(query: string): WorkflowTemplate[] {
    const searchTerm = query.toLowerCase();
    return Array.from(this.templates.values()).filter(template => 
      template.name.toLowerCase().includes(searchTerm) ||
      template.description.toLowerCase().includes(searchTerm) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
      template.category.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Get template by ID
   */
  getTemplate(id: string): WorkflowTemplate | null {
    return this.templates.get(id) || null;
  }

  /**
   * Get recommended templates based on user context
   */
  getRecommendedTemplates(userContext: {
    industry?: string;
    experience?: 'beginner' | 'intermediate' | 'advanced';
    platform?: string;
    goals?: string[];
  }): WorkflowTemplate[] {
    let templates = Array.from(this.templates.values());

    // Filter by experience level
    if (userContext.experience) {
      templates = templates.filter(t => 
        t.difficulty === userContext.experience || 
        (userContext.experience === 'intermediate' && t.difficulty === 'beginner')
      );
    }

    // Filter by platform
    if (userContext.platform) {
      templates = templates.filter(t => 
        t.platform === userContext.platform || t.platform === 'multi-platform'
      );
    }

    // Score by relevance to goals
    if (userContext.goals) {
      templates = templates.map(template => ({
        ...template,
        relevanceScore: this.calculateRelevanceScore(template, userContext.goals!)
      })).sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore);
    }

    return templates.slice(0, 5); // Return top 5 recommendations
  }

  private calculateRelevanceScore(template: WorkflowTemplate, goals: string[]): number {
    let score = 0;
    const searchText = `${template.name} ${template.description} ${template.tags.join(' ')} ${template.businessValue}`.toLowerCase();
    
    goals.forEach(goal => {
      const goalWords = goal.toLowerCase().split(' ');
      goalWords.forEach(word => {
        if (searchText.includes(word)) {
          score += 1;
        }
      });
    });

    return score;
  }

  /**
   * Get template statistics
   */
  getTemplateStats(): {
    total: number;
    byCategory: Record<string, number>;
    byDifficulty: Record<string, number>;
    byPlatform: Record<string, number>;
  } {
    const templates = Array.from(this.templates.values());
    
    return {
      total: templates.length,
      byCategory: this.groupBy(templates, 'category'),
      byDifficulty: this.groupBy(templates, 'difficulty'),
      byPlatform: this.groupBy(templates, 'platform')
    };
  }

  private groupBy(items: WorkflowTemplate[], key: keyof WorkflowTemplate): Record<string, number> {
    return items.reduce((acc, item) => {
      const value = item[key] as string;
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
}