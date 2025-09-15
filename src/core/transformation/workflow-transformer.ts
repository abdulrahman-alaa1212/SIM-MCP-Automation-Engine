/**
 * Workflow Transformer - Core transformation logic
 * Handles the actual transformation between different workflow platforms
 */

import { logger, loggers } from '../../utils/logger';
import { 
  WorkflowInput, 
  TransformationResult, 
  MappingReport, 
  Platform,
  TransformationOptions,
  ParsedWorkflow,
  BusinessLogic,
  MappingSummary
} from './transformation-engine';

export interface TransformationOptions {
  preserveBusinessLogic?: boolean;
  optimizeForTarget?: boolean;
  includeValidation?: boolean;
  generateTests?: boolean;
  includeDocumentation?: boolean;
  strictMode?: boolean;
}

export interface ParsedWorkflow {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  triggers: WorkflowTrigger[];
  variables: WorkflowVariable[];
  metadata: WorkflowMetadata;
}

export interface WorkflowNode {
  id: string;
  type: string;
  name: string;
  parameters: Record<string, any>;
  position?: NodePosition;
  platform: Platform;
  capabilities: NodeCapabilities;
}

export interface WorkflowConnection {
  source: string;
  target: string;
  sourceOutput?: string;
  targetInput?: string;
  conditions?: ConnectionCondition[];
}

export interface BusinessLogic {
  rules: BusinessRule[];
  conditions: BusinessCondition[];
  transformations: DataTransformation[];
  validations: BusinessValidation[];
  workflows: LogicFlow[];
}

/**
 * Multi-format workflow parser
 */
export class WorkflowParser {
  private platform: Platform;

  constructor(platform: Platform) {
    this.platform = platform;
  }

  async parse(content: string): Promise<ParsedWorkflow> {
    try {
      switch (this.platform) {
        case 'n8n':
          return this.parseN8nWorkflow(content);
        case 'sim':
          return this.parseSimWorkflow(content);
        case 'zapier':
          return this.parseZapierWorkflow(content);
        case 'power-automate':
          return this.parsePowerAutomateWorkflow(content);
        default:
          return this.parseGenericWorkflow(content);
      }
    } catch (error) {
      loggers.error(`Failed to parse ${this.platform} workflow`, error as Error);
      throw new Error(`Failed to parse ${this.platform} workflow: ${(error as Error).message}`);
    }
  }

  private parseN8nWorkflow(content: string): ParsedWorkflow {
    const workflow = JSON.parse(content);
    
    const nodes: WorkflowNode[] = (workflow.nodes || []).map((node: any) => ({
      id: node.name || node.id,
      type: node.type,
      name: node.name,
      parameters: node.parameters || {},
      position: node.position,
      platform: 'n8n' as Platform,
      capabilities: this.extractN8nCapabilities(node)
    }));

    const connections: WorkflowConnection[] = [];
    if (workflow.connections) {
      for (const [sourceNode, targets] of Object.entries(workflow.connections)) {
        for (const [outputIndex, targetList] of Object.entries(targets as any)) {
          for (const target of targetList as any[]) {
            connections.push({
              source: sourceNode,
              target: target.node,
              sourceOutput: outputIndex,
              targetInput: target.type
            });
          }
        }
      }
    }

    return {
      nodes,
      connections,
      triggers: this.extractN8nTriggers(nodes),
      variables: this.extractN8nVariables(workflow),
      metadata: {
        name: workflow.name,
        version: workflow.version,
        description: workflow.description
      }
    };
  }

  private parseSimWorkflow(content: string): ParsedWorkflow {
    // Parse YAML content for SIM.ai workflows
    const workflow = this.parseYaml(content);
    
    const nodes: WorkflowNode[] = (workflow.blocks || []).map((block: any, index: number) => ({
      id: block.name || `block_${index}`,
      type: block.type,
      name: block.name || `Block ${index + 1}`,
      parameters: block.config || {},
      platform: 'sim' as Platform,
      capabilities: this.extractSimCapabilities(block)
    }));

    const connections: WorkflowConnection[] = (workflow.connections || []).map((conn: any) => ({
      source: conn.from,
      target: conn.to,
      conditions: conn.conditions
    }));

    return {
      nodes,
      connections,
      triggers: this.extractSimTriggers(nodes),
      variables: this.extractSimVariables(workflow),
      metadata: {
        name: workflow.name,
        version: workflow.version,
        description: workflow.description
      }
    };
  }

  private parseZapierWorkflow(content: string): ParsedWorkflow {
    const workflow = JSON.parse(content);
    
    const nodes: WorkflowNode[] = (workflow.steps || []).map((step: any, index: number) => ({
      id: step.id || `step_${index}`,
      type: step.type || 'action',
      name: step.title || `Step ${index + 1}`,
      parameters: step.params || {},
      platform: 'zapier' as Platform,
      capabilities: this.extractZapierCapabilities(step)
    }));

    // Zapier has implicit sequential connections
    const connections: WorkflowConnection[] = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      connections.push({
        source: nodes[i].id,
        target: nodes[i + 1].id
      });
    }

    return {
      nodes,
      connections,
      triggers: nodes.filter(n => n.type === 'trigger').map(n => ({ nodeId: n.id, type: 'webhook' })),
      variables: [],
      metadata: {
        name: workflow.title,
        description: workflow.description
      }
    };
  }

  private parsePowerAutomateWorkflow(content: string): ParsedWorkflow {
    const workflow = JSON.parse(content);
    
    const actions = workflow.definition?.actions || {};
    const nodes: WorkflowNode[] = Object.entries(actions).map(([key, action]: [string, any]) => ({
      id: key,
      type: action.type,
      name: action.metadata?.operationMetadataId || key,
      parameters: action.inputs || {},
      platform: 'power-automate' as Platform,
      capabilities: this.extractPowerAutomateCapabilities(action)
    }));

    const connections: WorkflowConnection[] = this.extractPowerAutomateConnections(actions);

    return {
      nodes,
      connections,
      triggers: this.extractPowerAutomateTriggers(workflow),
      variables: [],
      metadata: {
        name: workflow.displayName,
        description: workflow.description
      }
    };
  }

  private parseGenericWorkflow(content: string): ParsedWorkflow {
    // Try to parse as JSON first, then YAML
    let workflow: any;
    try {
      workflow = JSON.parse(content);
    } catch {
      workflow = this.parseYaml(content);
    }

    const nodes: WorkflowNode[] = (workflow.nodes || workflow.steps || workflow.blocks || [])
      .map((node: any, index: number) => ({
        id: node.id || node.name || `node_${index}`,
        type: node.type || 'action',
        name: node.name || node.title || `Node ${index + 1}`,
        parameters: node.parameters || node.config || node.inputs || {},
        platform: 'generic' as Platform,
        capabilities: { inputs: [], outputs: [], configurable: true }
      }));

    return {
      nodes,
      connections: workflow.connections || [],
      triggers: [],
      variables: [],
      metadata: {
        name: workflow.name || workflow.title,
        description: workflow.description
      }
    };
  }

  // Utility methods
  private parseYaml(content: string): any {
    // Simple YAML parser - in production, use a proper YAML library
    const lines = content.split('\n');
    const result: any = {};
    let currentSection: any = result;
    let currentKey = '';
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      
      if (trimmed.includes(':')) {
        const [key, value] = trimmed.split(':', 2);
        const cleanKey = key.trim();
        const cleanValue = value?.trim();
        
        if (cleanValue) {
          currentSection[cleanKey] = this.parseYamlValue(cleanValue);
        } else {
          currentSection[cleanKey] = {};
          currentKey = cleanKey;
        }
      }
    }
    
    return result;
  }

  private parseYamlValue(value: string): any {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === 'null') return null;
    if (/^\d+$/.test(value)) return parseInt(value);
    if (/^\d+\.\d+$/.test(value)) return parseFloat(value);
    if (value.startsWith('"') && value.endsWith('"')) return value.slice(1, -1);
    return value;
  }

  private extractN8nCapabilities(node: any): NodeCapabilities {
    return {
      inputs: node.typeVersion ? ['main'] : [],
      outputs: ['main'],
      configurable: true,
      async: node.type?.includes('webhook') || false
    };
  }

  private extractSimCapabilities(block: any): NodeCapabilities {
    return {
      inputs: block.type === 'starter' ? [] : ['input'],
      outputs: block.type === 'response' ? [] : ['output'],
      configurable: true,
      async: block.type === 'agent' || false
    };
  }

  private extractZapierCapabilities(step: any): NodeCapabilities {
    return {
      inputs: step.type === 'trigger' ? [] : ['input'],
      outputs: ['output'],
      configurable: true,
      async: true
    };
  }

  private extractPowerAutomateCapabilities(action: any): NodeCapabilities {
    return {
      inputs: ['input'],
      outputs: ['output'],
      configurable: true,
      async: action.type?.includes('Http') || false
    };
  }

  private extractN8nTriggers(nodes: WorkflowNode[]): WorkflowTrigger[] {
    return nodes
      .filter(node => node.type.includes('trigger') || node.type.includes('webhook'))
      .map(node => ({
        nodeId: node.id,
        type: node.type.includes('webhook') ? 'webhook' : 'schedule'
      }));
  }

  private extractSimTriggers(nodes: WorkflowNode[]): WorkflowTrigger[] {
    return nodes
      .filter(node => node.type === 'starter')
      .map(node => ({
        nodeId: node.id,
        type: 'webhook'
      }));
  }

  private extractN8nVariables(workflow: any): WorkflowVariable[] {
    // Extract variables from workflow settings or node parameters
    const variables: WorkflowVariable[] = [];
    
    if (workflow.settings?.variables) {
      for (const [key, value] of Object.entries(workflow.settings.variables)) {
        variables.push({
          name: key,
          value: value,
          type: typeof value,
          scope: 'workflow'
        });
      }
    }
    
    return variables;
  }

  private extractSimVariables(workflow: any): WorkflowVariable[] {
    const variables: WorkflowVariable[] = [];
    
    if (workflow.variables) {
      for (const [key, value] of Object.entries(workflow.variables)) {
        variables.push({
          name: key,
          value: value,
          type: typeof value,
          scope: 'workflow'
        });
      }
    }
    
    return variables;
  }

  private extractPowerAutomateConnections(actions: any): WorkflowConnection[] {
    const connections: WorkflowConnection[] = [];
    
    for (const [actionId, action] of Object.entries(actions) as [string, any][]) {
      if (action.runAfter) {
        for (const dependency of Object.keys(action.runAfter)) {
          connections.push({
            source: dependency,
            target: actionId
          });
        }
      }
    }
    
    return connections;
  }

  private extractPowerAutomateTriggers(workflow: any): WorkflowTrigger[] {
    const triggers: WorkflowTrigger[] = [];
    
    if (workflow.definition?.triggers) {
      for (const [triggerId, trigger] of Object.entries(workflow.definition.triggers) as [string, any][]) {
        triggers.push({
          nodeId: triggerId,
          type: trigger.type === 'Request' ? 'webhook' : 'schedule'
        });
      }
    }
    
    return triggers;
  }
}

// Supporting interfaces
interface NodePosition {
  x: number;
  y: number;
}

interface NodeCapabilities {
  inputs: string[];
  outputs: string[];
  configurable: boolean;
  async?: boolean;
}

interface WorkflowTrigger {
  nodeId: string;
  type: 'webhook' | 'schedule' | 'manual' | 'event';
}

interface WorkflowVariable {
  name: string;
  value: any;
  type: string;
  scope: 'workflow' | 'global' | 'local';
}

interface ConnectionCondition {
  field: string;
  operator: string;
  value: any;
}

interface BusinessRule {
  id: string;
  name: string;
  description: string;
  condition: string;
  action: string;
  priority: number;
}

interface BusinessCondition {
  id: string;
  expression: string;
  description: string;
}

interface DataTransformation {
  id: string;
  input: string;
  output: string;
  logic: string;
}

interface BusinessValidation {
  id: string;
  field: string;
  rules: string[];
}

interface LogicFlow {
  id: string;
  steps: string[];
  conditions: string[];
}