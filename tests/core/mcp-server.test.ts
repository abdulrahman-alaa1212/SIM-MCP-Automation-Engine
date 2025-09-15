/**
 * Comprehensive MCP Server Functionality Tests
 * Based on design requirements for SIM-MCP automation tool verification
 */

import { MCPServer } from '../../src/core/mcp/mcp-server.js';

describe('MCP Server Functionality Verification', () => {
  let mcpServer: MCPServer;

  beforeEach(async () => {
    mcpServer = new MCPServer();
  });

  afterEach(async () => {
    if (mcpServer) {
      await mcpServer.shutdown();
    }
  });

  describe('Core MCP Tools Verification', () => {
    
    beforeEach(async () => {
      await mcpServer.initialize();
    });

    describe('analyze_automation_workflow', () => {
      const sampleWorkflow = {
        platform: 'n8n',
        content: JSON.stringify({
          nodes: [
            { name: 'Start', type: 'n8n-nodes-base.start' },
            { name: 'HTTP Request', type: 'n8n-nodes-base.httpRequest' },
            { name: 'JSON Parser', type: 'n8n-nodes-base.set' }
          ],
          connections: {}
        }),
        name: 'Test Workflow'
      };

      it('should analyze workflow architecture patterns', async () => {
        const args = {
          workflow: sampleWorkflow,
          options: {
            analysisDepth: 'detailed',
            includeBusinessAnalysis: true
          }
        };

        const stats = mcpServer.getStats();
        expect(stats.tools.total).toBeGreaterThan(0);
        
        // Mock tool call since we can't easily test the actual MCP protocol
        const result = await mcpServer['handleWorkflowAnalysis'](args, {});
        
        expect(result.success).toBe(true);
        expect(result.analysis).toBeDefined();
        expect(result.analysis.workflow.platform).toBe('n8n');
        expect(result.analysis.architecturalPatterns).toBeInstanceOf(Array);
        expect(result.analysis.technicalDebt).toBeInstanceOf(Array);
        expect(result.analysis.recommendations).toBeInstanceOf(Array);
        expect(result.analysis.confidence).toBeGreaterThan(0);
      });

      it('should handle invalid workflow content gracefully', async () => {
        const args = {
          workflow: {
            platform: 'n8n',
            content: 'invalid json content',
            name: 'Invalid Workflow'
          }
        };

        const result = await mcpServer['handleWorkflowAnalysis'](args, {});
        expect(result.success).toBe(true);
        expect(result.analysis.workflow.complexity).toBeDefined();
      });

      it('should provide business context analysis when provided', async () => {
        const args = {
          workflow: sampleWorkflow,
          businessContext: {
            domain: 'e-commerce',
            objectives: ['automate order processing'],
            constraints: ['GDPR compliance']
          }
        };

        const result = await mcpServer['handleWorkflowAnalysis'](args, {});
        expect(result.success).toBe(true);
        expect(result.analysis.businessAlignment).toBeDefined();
        expect(result.analysis.businessAlignment.domainFit).toBeGreaterThan(0);
      });
    });

    describe('transform_workflow_platform', () => {
      const sourceWorkflow = {
        platform: 'n8n',
        content: JSON.stringify({
          nodes: [
            { name: 'Start', type: 'n8n-nodes-base.start' },
            { name: 'HTTP Request', type: 'n8n-nodes-base.httpRequest' }
          ],
          connections: {}
        }),
        name: 'Source Workflow'
      };

      it('should transform n8n workflow to SIM.ai format', async () => {
        const args = {
          sourceWorkflow,
          targetPlatform: 'sim',
          transformationOptions: {
            preserveBusinessLogic: true,
            optimizeForTarget: true
          }
        };

        const result = await mcpServer['handleWorkflowTransformation'](args, {});
        
        expect(result.success).toBe(true);
        expect(result.transformation).toBeDefined();
        expect(result.transformation.targetWorkflow).toContain('name: "Transformed Workflow"');
        expect(result.transformation.mappingReport).toBeDefined();
        expect(result.transformation.mappingReport.directMappings).toBeInstanceOf(Array);
        expect(result.transformation.mappingReport.businessLogicPreservation).toBeGreaterThan(0);
        expect(result.transformation.confidence).toBeGreaterThan(0);
      });

      it('should provide validation results when requested', async () => {
        const args = {
          sourceWorkflow,
          targetPlatform: 'sim',
          transformationOptions: {
            includeValidation: true
          }
        };

        const result = await mcpServer['handleWorkflowTransformation'](args, {});
        expect(result.transformation.validationResults).toBeDefined();
        expect(result.transformation.validationResults.syntaxValid).toBe(true);
        expect(result.transformation.validationResults.businessLogicIntact).toBe(true);
      });

      it('should generate implementation guidance', async () => {
        const args = {
          sourceWorkflow,
          targetPlatform: 'sim'
        };

        const result = await mcpServer['handleWorkflowTransformation'](args, {});
        expect(result.transformation.estimatedEffort).toBeDefined();
        expect(result.transformation.estimatedEffort.automated).toBeDefined();
        expect(result.transformation.estimatedEffort.timeEstimate).toBeDefined();
      });
    });

    describe('consult_automation_methodology', () => {
      it('should provide methodology recommendations', async () => {
        const args = {
          query: 'What are the best practices for event-driven automation?',
          domain: 'methodologies',
          includeExamples: true
        };

        const result = await mcpServer['handleMethodologyConsultation'](args, {});
        
        expect(result.success).toBe(true);
        expect(result.consultation).toBeDefined();
        expect(result.consultation.recommendations).toBeInstanceOf(Array);
        expect(result.consultation.bestPractices).toBeInstanceOf(Array);
        expect(result.consultation.examples).toBeInstanceOf(Array);
        expect(result.consultation.confidence).toBeGreaterThan(0);
      });

      it('should handle different consultation domains', async () => {
        const domains = ['methodologies', 'architecture', 'best-practices', 'patterns'];
        
        for (const domain of domains) {
          const args = {
            query: `Best practices for ${domain}`,
            domain
          };

          const result = await mcpServer['handleMethodologyConsultation'](args, {});
          expect(result.success).toBe(true);
          expect(result.consultation.domain).toBe(domain);
        }
      });
    });

    describe('validate_workflow_compliance', () => {
      const workflow = {
        platform: 'n8n',
        content: JSON.stringify({
          nodes: [{ name: 'Start', type: 'n8n-nodes-base.start' }],
          connections: {}
        }),
        name: 'Test Workflow'
      };

      it('should validate business rules compliance', async () => {
        const args = {
          workflow,
          validationRules: {
            businessRules: ['Data retention policy', 'Access control'],
            securityPolicies: ['Data encryption', 'Input validation']
          }
        };

        const result = await mcpServer['handleWorkflowValidation'](args, {});
        
        expect(result.success).toBe(true);
        expect(result.validation).toBeDefined();
        expect(result.validation.validationResults.businessRules).toBeDefined();
        expect(result.validation.validationResults.securityPolicies).toBeDefined();
        expect(result.validation.overallScore).toBeGreaterThan(0);
      });

      it('should provide fix suggestions when enabled', async () => {
        const args = {
          workflow,
          options: {
            suggestFixes: true
          }
        };

        const result = await mcpServer['handleWorkflowValidation'](args, {});
        expect(result.validation.recommendations).toBeInstanceOf(Array);
      });
    });

    describe('optimize_workflow_performance', () => {
      const workflow = {
        platform: 'n8n',
        content: JSON.stringify({
          nodes: [
            { name: 'Start', type: 'n8n-nodes-base.start' },
            { name: 'API Call 1', type: 'n8n-nodes-base.httpRequest' },
            { name: 'API Call 2', type: 'n8n-nodes-base.httpRequest' }
          ],
          connections: {}
        }),
        name: 'Performance Test Workflow'
      };

      it('should identify performance bottlenecks', async () => {
        const args = {
          workflow,
          performanceMetrics: {
            currentExecutionTime: 45000,
            resourceUsage: { cpu: 0.6, memory: 0.4 },
            errorRate: 0.02
          }
        };

        const result = await mcpServer['handlePerformanceOptimization'](args, {});
        
        expect(result.success).toBe(true);
        expect(result.optimization).toBeDefined();
        expect(result.optimization.bottlenecks).toBeInstanceOf(Array);
        expect(result.optimization.optimizations).toBeInstanceOf(Array);
        expect(result.optimization.projectedPerformance).toBeDefined();
        expect(result.optimization.implementationPlan).toBeInstanceOf(Array);
      });

      it('should suggest concrete optimizations', async () => {
        const args = { workflow };

        const result = await mcpServer['handlePerformanceOptimization'](args, {});
        const optimizations = result.optimization.optimizations;
        
        expect(optimizations.length).toBeGreaterThan(0);
        expect(optimizations[0]).toHaveProperty('type');
        expect(optimizations[0]).toHaveProperty('estimatedImprovement');
        expect(optimizations[0]).toHaveProperty('implementationComplexity');
      });
    });

    describe('assess_workflow_security', () => {
      const workflow = {
        platform: 'n8n',
        content: JSON.stringify({
          nodes: [
            { name: 'Start', type: 'n8n-nodes-base.start' },
            { name: 'User Input', type: 'n8n-nodes-base.webhook' }
          ],
          connections: {}
        }),
        name: 'Security Test Workflow'
      };

      it('should identify security vulnerabilities', async () => {
        const args = {
          workflow,
          securityContext: {
            dataClassification: 'confidential',
            complianceRequirements: ['GDPR', 'SOX']
          },
          assessmentOptions: {
            includeVulnerabilityScanning: true,
            includeThreatModeling: true
          }
        };

        const result = await mcpServer['handleSecurityAssessment'](args, {});
        
        expect(result.success).toBe(true);
        expect(result.assessment).toBeDefined();
        expect(result.assessment.vulnerabilities).toBeInstanceOf(Array);
        expect(result.assessment.threatModel).toBeDefined();
        expect(result.assessment.securityScore).toBeGreaterThan(0);
        expect(result.assessment.recommendations).toBeInstanceOf(Array);
      });

      it('should handle different data classifications', async () => {
        const classifications = ['public', 'internal', 'confidential', 'restricted'];
        
        for (const classification of classifications) {
          const args = {
            workflow,
            securityContext: { dataClassification: classification }
          };

          const result = await mcpServer['handleSecurityAssessment'](args, {});
          expect(result.success).toBe(true);
          expect(result.assessment.workflow.dataClassification).toBe(classification);
        }
      });
    });
  });

  describe('Session Management', () => {
    beforeEach(async () => {
      await mcpServer.initialize();
    });

    it('should create and manage sessions', async () => {
      // Create session
      const createResult = await mcpServer['handleSessionManagement']({
        action: 'create',
        sessionData: { userId: 'test-user' }
      }, {});
      
      expect(createResult.success).toBe(true);
      expect(createResult.session.sessionId).toBeDefined();
      
      const sessionId = createResult.session.sessionId;
      
      // Get session
      const getResult = await mcpServer['handleSessionManagement']({
        action: 'get',
        sessionId
      }, {});
      
      expect(getResult.success).toBe(true);
      expect(getResult.session.sessionId).toBe(sessionId);
      
      // List sessions
      const listResult = await mcpServer['handleSessionManagement']({
        action: 'list'
      }, {});
      
      expect(listResult.success).toBe(true);
      expect(listResult.sessions).toBeInstanceOf(Array);
      expect(listResult.count).toBeGreaterThan(0);
    });

    it('should handle session context updates', async () => {
      const createResult = await mcpServer['handleSessionManagement']({
        action: 'create'
      }, {});
      
      const sessionId = createResult.session.sessionId;
      
      const updateResult = await mcpServer['handleSessionManagement']({
        action: 'update',
        sessionId,
        sessionData: {
          businessContext: { domain: 'e-commerce' },
          preferences: { analysisDepth: 'comprehensive' }
        }
      }, {});
      
      expect(updateResult.success).toBe(true);
    });
  });

  describe('Server Health and Statistics', () => {
    it('should provide server health information', async () => {
      await mcpServer.initialize();
      
      const health = mcpServer.getHealth();
      expect(health.status).toBe('healthy');
      expect(health.initialized).toBe(true);
      expect(health.tools.total).toBeGreaterThan(0);
    });

    it('should track tool usage statistics', async () => {
      await mcpServer.initialize();
      
      const stats = mcpServer.getStats();
      expect(stats.initialized).toBe(true);
      expect(stats.toolsCount).toBeGreaterThan(0);
      expect(stats.toolCategories).toBeDefined();
      expect(stats.toolStats).toBeInstanceOf(Array);
    });

    it('should categorize tools correctly', async () => {
      await mcpServer.initialize();
      
      const stats = mcpServer.getStats();
      const categories = stats.toolCategories;
      
      expect(categories.analysis).toContain('analyze_automation_workflow');
      expect(categories.transformation).toContain('transform_workflow_platform');
      expect(categories.consultation).toContain('consult_automation_methodology');
      expect(categories.validation).toContain('validate_workflow_compliance');
      expect(categories.optimization).toContain('optimize_workflow_performance');
      expect(categories.security).toContain('assess_workflow_security');
    });
  });

  describe('Error Handling', () => {
    beforeEach(async () => {
      await mcpServer.initialize();
    });

    it('should handle malformed workflow content', async () => {
      const args = {
        workflow: {
          platform: 'n8n',
          content: 'malformed json {',
          name: 'Malformed Workflow'
        }
      };

      const result = await mcpServer['handleWorkflowAnalysis'](args, {});
      expect(result.success).toBe(true); // Should handle gracefully
    });

    it('should handle missing required parameters', async () => {
      try {
        await mcpServer['handleWorkflowTransformation']({}, {});
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Performance Requirements', () => {
    beforeEach(async () => {
      await mcpServer.initialize();
    });

    it('should complete simple analysis within 5 seconds', async () => {
      const start = Date.now();
      
      const args = {
        workflow: {
          platform: 'n8n',
          content: JSON.stringify({ nodes: [], connections: {} }),
          name: 'Simple Workflow'
        }
      };

      await mcpServer['handleWorkflowAnalysis'](args, {});
      
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(5000);
    });

    it('should complete workflow transformation within 30 seconds', async () => {
      const start = Date.now();
      
      const args = {
        sourceWorkflow: {
          platform: 'n8n',
          content: JSON.stringify({ nodes: [], connections: {} }),
          name: 'Source Workflow'
        },
        targetPlatform: 'sim'
      };

      await mcpServer['handleWorkflowTransformation'](args, {});
      
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(30000);
    });
  });
});