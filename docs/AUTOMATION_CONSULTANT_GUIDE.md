# AI Automation Consultant - Complete Usage Guide

## 🚀 Overview

The AI Automation Consultant is a comprehensive system that transforms your existing SIM-MCP server into a world-class automation engineering expert. It provides deep expertise in automation methodologies, multi-platform workflow transformation, and engineering best practices.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    AI Automation Consultant                 │
├─────────────────────────────────────────────────────────────┤
│  Enhanced MCP Server Layer                                  │
│  • 12 Advanced Consulting Tools                             │
│  • Multi-Platform Analysis & Transformation                 │
│  • Business Logic Validation                               │
│  • Conversation Context Management                          │
├─────────────────────────────────────────────────────────────┤
│  Enhanced RAG System                                        │
│  • Automation Methodologies Knowledge Base                  │
│  • Multi-Platform Documentation                            │
│  • Pattern Library & Best Practices                        │
│  • Business Process Analysis                               │
├─────────────────────────────────────────────────────────────┤
│  Enhanced Tools Bridge                                      │
│  • 10 REST API Endpoints                                   │
│  • File Upload & Multi-Format Processing                   │
│  • Session Management                                       │
│  • Qwen Integration with 12 Enhanced Functions             │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Core Capabilities

### 1. **Comprehensive Workflow Analysis**
- Architectural pattern recognition (Event-driven, Microservices, Pipeline, etc.)
- Technical debt assessment with remediation guidance
- Security vulnerability identification
- Scalability bottleneck analysis
- Business logic extraction and validation

### 2. **Multi-Platform Transformation**
- Intelligent workflow transformation between n8n, SIM, Zapier, Power Automate
- Business logic preservation during transformation
- Concept mapping with confidence scoring
- Manual intervention identification
- Implementation effort estimation

### 3. **Expert Methodology Consultation**
- Automation engineering best practices
- Architectural pattern recommendations
- Performance optimization strategies
- Monitoring and observability guidance
- Compliance and governance frameworks

### 4. **Advanced File Processing**
- Multi-format support (JSON, YAML, MD, TXT)
- Business context extraction from documentation
- File correlation and relationship analysis
- Workflow parsing and validation
- Documentation generation

### 5. **Conversation Context Management**
- Session-based context preservation
- Recommendation history tracking
- Project context accumulation
- Related discussion retrieval
- User preference learning

## 🔧 Installation & Setup

### Prerequisites
- Node.js 18+
- Existing SIM-MCP server setup
- Environment variables configured

### Installation Steps

1. **Install Dependencies**
```bash
npm install
# Additional dependencies for enhanced features
npm install uuid js-yaml chromadb
```

2. **Environment Configuration**
```env
# Existing SIM.ai configuration
SIM_API_URL=https://api.sim.ai
SIM_API_KEY=your_sim_api_key_here

# Enhanced consultant configuration
CONSULTANT_DATA_DIR=./data/consultant
BRIDGE_PORT=8080
LOG_LEVEL=info
```

3. **Initialize Enhanced System**
```bash
# Run enhanced setup
npm run setup:enhanced

# Or start individual components
npm run start:enhanced-bridge
npm run start:enhanced-mcp
```

## 📡 API Endpoints

### Core Analysis Endpoints

#### `POST /analyze`
Comprehensive workflow analysis with multiple analysis types.

**Request:**
```json
{
  "workflow": {
    "platform": "n8n",
    "content": "{ ... workflow JSON ... }",
    "name": "Customer Support Automation"
  },
  "businessContext": {
    "domain": "customer-service",
    "objectives": ["reduce response time", "improve satisfaction"],
    "constraints": ["budget under $10k", "must integrate with Salesforce"]
  },
  "options": {
    "includeBusinessAnalysis": true,
    "includeScalabilityAssessment": true,
    "includeSecurityReview": true,
    "generateRecommendations": true
  },
  "sessionId": "session_123"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "session_123",
  "analysis": {
    "architecturalAnalysis": {
      "patterns": ["event-driven", "pipeline"],
      "technicalDebt": [...],
      "recommendations": [...]
    },
    "businessAnalysis": {
      "processes": [...],
      "stakeholderImpact": [...]
    },
    "scalabilityAnalysis": {
      "bottlenecks": [...],
      "recommendations": [...]
    }
  },
  "summary": "Found 3 architectural patterns, identified 2 technical debt items"
}
```

#### `POST /transform`
Multi-platform workflow transformation with business logic preservation.

**Request:**
```json
{
  "sourceWorkflow": {
    "platform": "n8n",
    "content": "{ ... n8n workflow JSON ... }"
  },
  "targetPlatform": "sim",
  "businessContext": {
    "domain": "e-commerce",
    "criticalProcesses": ["order processing", "inventory updates"]
  },
  "preserveBusinessLogic": true,
  "sessionId": "session_123"
}
```

**Response:**
```json
{
  "success": true,
  "transformation": {
    "targetWorkflow": "blocks:\n  - id: start\n    type: starter\n  ...",
    "mappings": [...],
    "warnings": [...],
    "manualInterventions": [...]
  },
  "implementationGuide": {
    "steps": [...],
    "estimatedTime": "1-2 days",
    "requiredSkills": ["SIM.ai YAML", "API Integration"]
  }
}
```

#### `POST /consult`
Expert automation methodology consultation.

**Request:**
```json
{
  "query": "How should I implement error handling in a multi-step automation workflow?",
  "domain": "methodologies",
  "context": {
    "currentPlatform": "n8n",
    "workflowComplexity": "high",
    "errorTolerance": "low"
  },
  "includeExamples": true,
  "sessionId": "session_123"
}
```

#### `POST /validate`
Business logic and compliance validation.

**Request:**
```json
{
  "workflow": { ... },
  "businessRequirements": [
    "Must process orders within 5 minutes",
    "Must send confirmation emails",
    "Must update inventory in real-time"
  ],
  "complianceRules": [
    "GDPR data protection",
    "PCI DSS for payments"
  ],
  "sessionId": "session_123"
}
```

### File Processing Endpoints

#### `POST /upload`
Multi-file upload and analysis with correlation.

**Request:**
```json
{
  "files": [
    {
      "filename": "workflow.json",
      "content": "{ ... n8n workflow ... }",
      "type": "json"
    },
    {
      "filename": "requirements.md",
      "content": "# Business Requirements\n...",
      "type": "md"
    }
  ],
  "options": {
    "extractBusinessContext": true,
    "parseWorkflows": true,
    "correlateFiles": true
  }
}
```

### Knowledge & Context Endpoints

#### `POST /knowledge/search`
Search automation knowledge base.

**Request:**
```json
{
  "query": "circuit breaker pattern implementation",
  "domain": "patterns",
  "platform": "all"
}
```

#### `GET /sessions/{sessionId}`
Retrieve conversation context.

#### `POST /platforms/compare`
Compare automation platforms.

**Request:**
```json
{
  "platforms": ["n8n", "sim", "zapier"],
  "criteria": ["cost", "complexity", "features"],
  "useCase": "e-commerce order processing"
}
```

## 🤖 Qwen Code CLI Integration

### Enhanced Functions Available

The enhanced Qwen integration provides 12 advanced functions:

1. **`analyze_automation_workflow`** - Comprehensive workflow analysis
2. **`transform_workflow_platform`** - Multi-platform transformation
3. **`consult_automation_methodology`** - Expert consultation
4. **`validate_business_logic`** - Business logic validation
5. **`assess_scalability_patterns`** - Scalability assessment
6. **`search_automation_knowledge`** - Knowledge base search
7. **`get_transformation_guidance`** - Platform migration guidance
8. **`analyze_business_processes`** - Business process extraction
9. **`upload_and_analyze_files`** - Multi-file analysis
10. **`get_conversation_context`** - Context retrieval
11. **`compare_automation_platforms`** - Platform comparison
12. **`generate_automation_roadmap`** - Strategic roadmap generation

### Usage Examples with Qwen

#### Workflow Analysis
```bash
qwen> Analyze this n8n workflow for architectural patterns and improvements:
[paste n8n JSON workflow]

# Qwen will automatically use analyze_automation_workflow function
```

#### Platform Transformation
```bash
qwen> Transform this n8n workflow to SIM.ai format, preserving the business logic for order processing:
[paste workflow]

# Qwen will use transform_workflow_platform function
```

#### Expert Consultation
```bash
qwen> I need guidance on implementing error handling patterns in automation workflows. My current setup uses n8n and processes high-volume e-commerce orders.

# Qwen will use consult_automation_methodology function
```

#### Multi-File Analysis
```bash
qwen> Analyze these files together - I have a workflow JSON, requirements document, and configuration file:
[provide file contents]

# Qwen will use upload_and_analyze_files function
```

### Enhanced System Prompt

The enhanced Qwen integration includes a comprehensive system prompt that makes it an expert automation consultant:

- **Methodology Expertise**: Event-driven architecture, microservices, pipeline patterns
- **Platform Knowledge**: Deep understanding of n8n, SIM, Zapier, Power Automate
- **Best Practices**: Security, scalability, maintainability, monitoring
- **Business Context**: Translates technical implementations to business value

## 🎯 Usage Scenarios

### Scenario 1: Migrating from n8n to SIM.ai

```bash
# Step 1: Analyze current n8n workflow
qwen> Analyze my n8n customer support workflow for migration readiness

# Step 2: Get transformation guidance
qwen> What should I consider when transforming from n8n to SIM.ai for a customer support workflow?

# Step 3: Perform transformation
qwen> Transform this n8n workflow to SIM.ai format:
[paste n8n JSON]

# Step 4: Validate business logic
qwen> Validate that the transformed workflow preserves our business requirements:
- Respond to tickets within 2 hours
- Escalate urgent issues to managers
- Update CRM with all interactions
```

### Scenario 2: Architecture Review and Optimization

```bash
# Step 1: Comprehensive analysis
qwen> Perform a comprehensive analysis of this automation workflow including scalability assessment:
[paste workflow]

# Step 2: Get methodology recommendations
qwen> Based on the analysis, what automation methodology improvements do you recommend for an e-commerce platform processing 1000 orders/day?

# Step 3: Generate implementation roadmap
qwen> Create a 6-month automation roadmap for our e-commerce platform with goals of reducing manual work by 80% and improving order processing speed.
```

### Scenario 3: Multi-File Project Analysis

```bash
# Upload and analyze multiple project files
qwen> Analyze these project files together:

File 1 - workflow.json:
[n8n workflow JSON]

File 2 - requirements.md:
# Business Requirements
- Process customer orders automatically
- Send confirmation emails
- Update inventory in real-time

File 3 - config.yaml:
api_endpoints:
  crm: https://api.salesforce.com
  inventory: https://api.inventory-system.com

# Qwen will correlate files and provide comprehensive analysis
```

## 🔍 Advanced Features

### Context Management

The system maintains conversation context across sessions:

```bash
# Session 1
qwen> Analyze this e-commerce workflow
[analysis provided with session ID]

# Session 2 (later)
qwen> Based on our previous analysis of the e-commerce workflow, what's the next step for implementation?
# System retrieves previous context and provides continuity
```

### Business Process Extraction

Automatically extracts business processes from technical workflows:

```json
{
  "businessProcesses": [
    {
      "name": "Order Processing",
      "steps": ["Receive order", "Validate payment", "Update inventory", "Send confirmation"],
      "stakeholders": ["Customer", "Sales Team", "Warehouse"],
      "businessValue": "Automated order fulfillment reduces processing time by 75%"
    }
  ]
}
```

### Scalability Assessment

Provides detailed scalability analysis:

```json
{
  "bottlenecks": [
    {
      "component": "Payment Processing API",
      "issue": "Sequential processing limits throughput",
      "recommendation": "Implement parallel processing with queue management"
    }
  ],
  "scalabilityScore": 6.5,
  "recommendations": [
    "Add circuit breaker pattern for external API calls",
    "Implement caching for frequently accessed data"
  ]
}
```

## 🛠️ Troubleshooting

### Common Issues

#### 1. **Connection Errors**
```bash
# Check bridge health
curl http://localhost:8080/health

# Verify MCP server status
npm run status:mcp
```

#### 2. **Analysis Failures**
- Ensure workflow content is valid JSON/YAML
- Check that business context is properly formatted
- Verify session ID consistency

#### 3. **Transformation Issues**
- Validate source workflow syntax
- Ensure target platform is supported
- Check for unsupported features in source workflow

#### 4. **Memory/Context Issues**
```bash
# Clear old sessions
npm run cleanup:sessions

# Check session statistics
curl http://localhost:8080/sessions
```

### Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| 400 | Invalid request format | Check JSON structure and required fields |
| 404 | Session/resource not found | Verify session ID or resource exists |
| 500 | Internal processing error | Check logs and retry with simpler input |
| 503 | Service unavailable | Restart enhanced bridge service |

## 📊 Performance Optimization

### Best Practices

1. **Session Management**
   - Use consistent session IDs for related operations
   - Clean up old sessions regularly
   - Limit session data size

2. **File Processing**
   - Keep uploaded files under 10MB
   - Use appropriate file types (JSON, YAML, MD, TXT)
   - Batch related files together

3. **Analysis Optimization**
   - Start with basic analysis before comprehensive
   - Use specific business context for better results
   - Cache frequently accessed knowledge

4. **Memory Usage**
   - Monitor conversation context size
   - Use cleanup utilities for old data
   - Configure appropriate retention policies

## 🔐 Security Considerations

### Data Protection
- All sensitive information is automatically masked
- Conversation contexts are encrypted at rest
- API keys and credentials are never logged
- Session data has configurable retention periods

### Access Control
- Session-based isolation
- No cross-session data leakage
- Audit logging for all operations
- Configurable data residency

## 📈 Monitoring & Analytics

### Available Metrics
- Session statistics and activity
- Analysis success rates
- Transformation accuracy
- Knowledge search effectiveness
- Performance benchmarks

### Monitoring Endpoints
```bash
# Session statistics
GET /sessions

# System health
GET /health

# Performance metrics
GET /metrics (if enabled)
```

## 🚀 Advanced Configuration

### Environment Variables
```env
# Enhanced consultant settings
CONSULTANT_DATA_DIR=./data/consultant
CONSULTANT_LOG_LEVEL=info
CONSULTANT_SESSION_RETENTION_DAYS=30
CONSULTANT_MAX_FILE_SIZE=10485760
CONSULTANT_ENABLE_METRICS=true

# Performance tuning
CONSULTANT_ANALYSIS_TIMEOUT=300000
CONSULTANT_TRANSFORMATION_TIMEOUT=600000
CONSULTANT_KNOWLEDGE_CACHE_SIZE=1000
```

### Custom Knowledge Base
```bash
# Add custom automation patterns
npm run knowledge:add-patterns ./custom-patterns.json

# Index custom documentation
npm run knowledge:index-docs ./custom-docs/

# Update methodology library
npm run knowledge:update-methodologies
```

This comprehensive guide provides everything needed to leverage the AI Automation Consultant's full capabilities for expert-level automation engineering and consulting.