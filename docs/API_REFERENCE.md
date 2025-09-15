# AI Automation Consultant - API Reference

## 🔗 Base URL
```
http://localhost:8080
```

## 📋 Authentication
Currently, the API uses basic authentication. Future versions will support API keys and OAuth.

## 🛠️ Core Analysis Endpoints

### POST /analyze
Perform comprehensive workflow analysis including architectural patterns, technical debt, and business logic assessment.

#### Request Body
```json
{
  "workflow": {
    "platform": "n8n" | "sim" | "zapier" | "power-automate" | "generic",
    "content": "string", // JSON or YAML workflow content
    "name": "string"    // Optional workflow name
  },
  "businessContext": {
    "domain": "string",           // Business domain (e.g., "e-commerce", "customer-service")
    "objectives": ["string"],     // Business objectives
    "constraints": ["string"],    // Technical/business constraints
    "stakeholders": ["string"],   // Involved stakeholders
    "complianceRequirements": ["string"] // Optional compliance needs
  },
  "options": {
    "includeBusinessAnalysis": boolean,     // Default: true
    "includeScalabilityAssessment": boolean, // Default: true
    "includeSecurityReview": boolean,       // Default: true
    "generateRecommendations": boolean      // Default: true
  },
  "sessionId": "string" // Optional session ID for context continuity
}
```

#### Response
```json
{
  "success": boolean,
  "sessionId": "string",
  "analysis": {
    "architecturalAnalysis": {
      "patterns": [
        {
          "name": "string",
          "type": "event-driven" | "pipeline" | "microservices" | "orchestration" | "choreography",
          "confidence": number, // 0-1
          "benefits": ["string"],
          "tradeoffs": ["string"],
          "implementationGuidance": "string"
        }
      ],
      "technicalDebt": [
        {
          "type": "complexity" | "maintainability" | "performance" | "security",
          "severity": "low" | "medium" | "high",
          "description": "string",
          "impact": "string",
          "remediation": "string"
        }
      ],
      "securityConsiderations": [
        {
          "type": "authentication" | "authorization" | "data-protection" | "communication",
          "severity": "low" | "medium" | "high" | "critical",
          "description": "string",
          "remediation": "string"
        }
      ],
      "recommendations": [
        {
          "id": "string",
          "type": "architectural" | "performance" | "security" | "maintainability" | "business",
          "priority": "low" | "medium" | "high" | "critical",
          "title": "string",
          "description": "string",
          "rationale": "string",
          "implementation": {
            "steps": [
              {
                "order": number,
                "description": "string",
                "estimatedTime": "string"
              }
            ],
            "codeExamples": [
              {
                "language": "string",
                "code": "string",
                "description": "string"
              }
            ]
          },
          "impact": {
            "performance": "negative" | "neutral" | "positive",
            "maintainability": "negative" | "neutral" | "positive",
            "security": "negative" | "neutral" | "positive",
            "businessValue": "low" | "medium" | "high"
          },
          "effort": {
            "timeRequired": "string",
            "complexity": "low" | "medium" | "high",
            "skillsRequired": ["string"]
          }
        }
      ]
    },
    "businessAnalysis": {
      "businessProcesses": [
        {
          "name": "string",
          "description": "string",
          "steps": ["string"],
          "inputs": ["string"],
          "outputs": ["string"],
          "businessValue": "string",
          "stakeholders": ["string"]
        }
      ],
      "decisionPoints": [
        {
          "name": "string",
          "condition": "string",
          "outcomes": ["string"],
          "businessRules": ["string"]
        }
      ]
    },
    "scalabilityAnalysis": {
      "bottlenecks": [
        {
          "component": "string",
          "issue": "string",
          "recommendation": "string",
          "priority": "low" | "medium" | "high"
        }
      ],
      "scalabilityScore": number, // 0-10
      "recommendations": ["string"]
    }
  },
  "summary": "string",
  "timestamp": "string" // ISO 8601
}
```

#### Example
```bash
curl -X POST http://localhost:8080/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "workflow": {
      "platform": "n8n",
      "content": "{\"nodes\":[...],\"connections\":{...}}",
      "name": "Customer Support Automation"
    },
    "businessContext": {
      "domain": "customer-service",
      "objectives": ["reduce response time", "improve satisfaction"],
      "constraints": ["budget under $10k"]
    },
    "options": {
      "includeBusinessAnalysis": true,
      "generateRecommendations": true
    }
  }'
```

### POST /transform
Transform workflows between different automation platforms with intelligent mapping and business logic preservation.

#### Request Body
```json
{
  "sourceWorkflow": {
    "platform": "n8n" | "sim" | "zapier" | "power-automate" | "generic",
    "content": "string", // Source workflow content
    "name": "string"    // Optional name
  },
  "targetPlatform": "n8n" | "sim" | "zapier" | "power-automate" | "generic",
  "businessContext": {
    "domain": "string",
    "criticalProcesses": ["string"], // Processes that must be preserved
    "constraints": ["string"]
  },
  "transformationOptions": {
    "preserveBusinessLogic": boolean,  // Default: true
    "optimizeForTarget": boolean,      // Default: true
    "includeValidation": boolean       // Default: true
  },
  "sessionId": "string"
}
```

#### Response
```json
{
  "success": boolean,
  "sessionId": "string",
  "transformation": {
    "targetWorkflow": "string", // Transformed workflow content
    "mappings": {
      "directMappings": [
        {
          "sourceNode": "object",
          "targetBlock": "object",
          "confidence": number,
          "preservedFunctionality": ["string"]
        }
      ],
      "approximateMappings": [
        {
          "sourceNode": "object",
          "targetBlock": "object",
          "confidence": number,
          "functionalityChanges": ["string"],
          "notes": "string"
        }
      ],
      "unmappedConcepts": [
        {
          "sourceNode": "object",
          "reason": "string",
          "suggestedAlternatives": ["string"]
        }
      ],
      "requiredManualIntervention": [
        {
          "type": "configuration" | "logic" | "integration" | "security",
          "description": "string",
          "priority": "low" | "medium" | "high",
          "guidance": "string"
        }
      ]
    },
    "warnings": [
      {
        "type": "functionality" | "performance" | "compatibility",
        "message": "string",
        "severity": "low" | "medium" | "high"
      }
    ],
    "validationResult": {
      "valid": boolean,
      "issues": [
        {
          "type": "error" | "warning" | "info",
          "message": "string",
          "component": "string"
        }
      ],
      "suggestions": ["string"]
    }
  },
  "implementationGuide": {
    "steps": ["string"],
    "estimatedTime": "string",
    "requiredSkills": ["string"]
  },
  "estimatedEffort": {
    "level": "Low" | "Medium" | "High",
    "estimatedTime": "string",
    "complexity": "Low" | "Medium" | "High",
    "riskFactors": ["string"]
  },
  "timestamp": "string"
}
```

### POST /consult
Get expert consultation on automation methodologies, engineering best practices, and architectural guidance.

#### Request Body
```json
{
  "query": "string", // Consultation question
  "domain": "methodologies" | "architecture" | "best-practices" | "patterns" | "scalability" | "security",
  "context": {
    "currentPlatform": "string",
    "workflowComplexity": "simple" | "medium" | "complex",
    "businessDomain": "string",
    "constraints": ["string"]
  },
  "includeExamples": boolean, // Default: true
  "sessionId": "string"
}
```

#### Response
```json
{
  "success": boolean,
  "sessionId": "string",
  "consultation": {
    "query": "string",
    "knowledge": [
      {
        "content": "string",
        "metadata": {
          "type": "docs" | "yaml-ref" | "examples" | "templates",
          "relevance": number,
          "source": "string"
        },
        "score": number
      }
    ],
    "methodologyGuidance": {
      "recommendations": [
        {
          "type": "string",
          "description": "string",
          "implementation": "object",
          "priority": "low" | "medium" | "high" | "critical"
        }
      ],
      "bestPractices": ["string"],
      "implementationPriority": ["object"]
    },
    "relatedDiscussions": [
      {
        "sessionId": "string",
        "timestamp": "string",
        "topic": "string",
        "summary": "string",
        "relevanceScore": number
      }
    ]
  },
  "recommendations": ["string"],
  "timestamp": "string"
}
```

### POST /validate
Validate business logic implementation against requirements and compliance standards.

#### Request Body
```json
{
  "workflow": "object", // Workflow to validate
  "businessRequirements": ["string"], // Business requirements to validate against
  "complianceRules": ["string"],      // Compliance rules to check
  "validationLevel": "basic" | "comprehensive" | "audit", // Default: comprehensive
  "sessionId": "string"
}
```

#### Response
```json
{
  "success": boolean,
  "sessionId": "string",
  "validation": {
    "valid": boolean,
    "issues": [
      {
        "type": "error" | "warning" | "info",
        "message": "string",
        "component": "string"
      }
    ],
    "suggestions": ["string"],
    "businessProcesses": [
      {
        "name": "string",
        "validationStatus": "passed" | "failed" | "warning",
        "issues": ["string"]
      }
    ]
  },
  "complianceReport": {
    "overallStatus": "Compliant" | "Non-Compliant",
    "issues": ["object"],
    "recommendations": ["string"],
    "complianceGaps": number
  },
  "actionItems": ["string"],
  "timestamp": "string"
}
```

## 📁 File Processing Endpoints

### POST /upload
Upload and analyze multiple files with correlation and business context extraction.

#### Request Body
```json
{
  "files": [
    {
      "filename": "string",
      "content": "string", // Base64 encoded or plain text
      "type": "json" | "yaml" | "md" | "txt"
    }
  ],
  "options": {
    "extractBusinessContext": boolean,  // Default: true
    "parseWorkflows": boolean,          // Default: true
    "correlateFiles": boolean,          // Default: true
    "generateRecommendations": boolean  // Default: true
  },
  "sessionId": "string"
}
```

#### Response
```json
{
  "success": boolean,
  "fileAnalysis": {
    "files": [
      {
        "filename": "string",
        "type": "json" | "yaml" | "md" | "txt",
        "metadata": {
          "size": number,
          "contentType": "workflow" | "documentation" | "configuration" | "business-context",
          "platform": "n8n" | "sim" | "zapier" | "power-automate" | "generic"
        },
        "extractedContext": {
          "domain": "string",
          "objectives": ["string"],
          "constraints": ["string"],
          "stakeholders": ["string"]
        },
        "parsedWorkflow": "object" // If applicable
      }
    ],
    "correlations": [
      {
        "files": ["string"],
        "relationship": "workflow-documentation" | "configuration-workflow" | "business-technical",
        "confidence": number,
        "description": "string"
      }
    ],
    "businessContext": "object", // Merged business context
    "workflows": ["object"],     // Extracted workflows
    "documentation": [
      {
        "filename": "string",
        "sections": [
          {
            "title": "string",
            "content": "string",
            "type": "requirement" | "specification" | "process" | "constraint" | "objective"
          }
        ],
        "businessRequirements": ["string"],
        "technicalSpecs": ["string"],
        "stakeholders": ["string"]
      }
    ]
  },
  "summary": {
    "totalFiles": number,
    "workflows": number,
    "documentation": number,
    "correlations": number,
    "businessContext": boolean
  },
  "timestamp": "string"
}
```

## 🔍 Knowledge & Context Endpoints

### POST /knowledge/search
Search the comprehensive automation knowledge base.

#### Request Body
```json
{
  "query": "string",
  "domain": "methodologies" | "patterns" | "platforms" | "best-practices" | "troubleshooting" | "all",
  "platform": "n8n" | "sim" | "zapier" | "power-automate" | "all",
  "sessionId": "string"
}
```

#### Response
```json
{
  "success": boolean,
  "results": [
    {
      "content": "string",
      "metadata": {
        "type": "docs" | "yaml-ref" | "examples" | "templates",
        "title": "string",
        "section": "string",
        "platform": "string"
      },
      "score": number
    }
  ],
  "relatedContext": [
    {
      "sessionId": "string",
      "topic": "string",
      "relevanceScore": number
    }
  ],
  "searchMetadata": {
    "query": "string",
    "domain": "string",
    "platform": "string",
    "resultCount": number,
    "timestamp": "string"
  }
}
```

### GET /sessions
Get session statistics and overview.

#### Response
```json
{
  "success": boolean,
  "sessionStats": {
    "totalSessions": number,
    "activeSessions": number,
    "totalProjects": number,
    "totalInteractions": number,
    "averageInteractionsPerSession": number
  },
  "timestamp": "string"
}
```

### GET /sessions/{sessionId}
Retrieve specific session context and history.

#### Response
```json
{
  "success": boolean,
  "session": {
    "sessionId": "string",
    "createdAt": "string",
    "lastActivity": "string",
    "totalInteractions": number,
    "businessDomain": "string",
    "previousAnalyses": [
      {
        "id": "string",
        "timestamp": "string",
        "type": "architecture" | "scalability" | "business-logic" | "transformation",
        "summary": "string"
      }
    ],
    "recommendationHistory": [
      {
        "id": "string",
        "timestamp": "string",
        "type": "string",
        "implementationStatus": "pending" | "in-progress" | "completed" | "rejected"
      }
    ],
    "conversationSummary": "string"
  },
  "timestamp": "string"
}
```

## 🔄 Platform & Comparison Endpoints

### GET /patterns
Get available architectural patterns.

#### Response
```json
{
  "success": boolean,
  "patterns": [
    {
      "name": "string",
      "type": "event-driven" | "pipeline" | "microservices" | "orchestration" | "choreography",
      "description": "string",
      "useCases": ["string"],
      "benefits": ["string"],
      "tradeoffs": ["string"]
    }
  ],
  "categories": ["string"],
  "timestamp": "string"
}
```

### GET /methodologies
Get automation methodologies.

#### Response
```json
{
  "success": boolean,
  "methodologies": [
    {
      "name": "string",
      "description": "string",
      "principles": ["string"],
      "applicableScenarios": ["string"],
      "implementation": "object"
    }
  ],
  "categories": ["string"],
  "timestamp": "string"
}
```

### POST /platforms/compare
Compare automation platforms based on criteria.

#### Request Body
```json
{
  "platforms": ["n8n", "sim", "zapier", "power-automate"],
  "criteria": ["cost", "complexity", "features", "scalability", "learning-curve"],
  "useCase": "string",
  "businessRequirements": "object"
}
```

#### Response
```json
{
  "success": boolean,
  "comparisons": [
    {
      "from": "string",
      "to": "string",
      "guidance": {
        "complexity": "string",
        "effort": "string",
        "commonPitfalls": ["string"],
        "bestPractices": ["string"]
      },
      "effort": {
        "estimatedHours": number,
        "complexity": "simple" | "medium" | "complex",
        "riskLevel": "low" | "medium" | "high"
      }
    }
  ],
  "criteria": ["string"],
  "timestamp": "string"
}
```

## 🛠️ Utility Endpoints

### GET /health
System health check.

#### Response
```json
{
  "status": "healthy" | "degraded" | "unhealthy",
  "timestamp": "string",
  "version": "string",
  "services": {
    "enhanced_mcp_server": "running" | "stopped" | "error",
    "automation_rag": "running" | "stopped" | "error",
    "context_manager": "running" | "stopped" | "error",
    "file_processor": "running" | "stopped" | "error"
  },
  "uptime": "string"
}
```

### GET /docs
API documentation endpoint.

#### Response
```json
{
  "title": "string",
  "version": "string",
  "description": "string",
  "endpoints": "object"
}
```

## 🚨 Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": number,
    "message": "string",
    "details": "string", // Optional additional details
    "timestamp": "string"
  }
}
```

### Common Error Codes

| Code | Description | Common Causes |
|------|-------------|---------------|
| 400 | Bad Request | Invalid JSON, missing required fields |
| 401 | Unauthorized | Invalid or missing authentication |
| 404 | Not Found | Session ID or resource doesn't exist |
| 413 | Payload Too Large | File upload exceeds size limit |
| 422 | Unprocessable Entity | Valid JSON but invalid business logic |
| 429 | Too Many Requests | Rate limiting exceeded |
| 500 | Internal Server Error | System error, check logs |
| 503 | Service Unavailable | System overloaded or maintenance |

## 📊 Rate Limiting

Current rate limits (per IP address):
- Analysis endpoints: 10 requests/minute
- File upload: 5 requests/minute
- Knowledge search: 20 requests/minute
- Other endpoints: 30 requests/minute

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
X-RateLimit-Reset: 1640995200
```

## 🔐 Security Headers

All responses include security headers:
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000
```

## 📝 Request/Response Examples

### Complete Workflow Analysis Example

**Request:**
```bash
curl -X POST http://localhost:8080/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "workflow": {
      "platform": "n8n",
      "content": "{\"nodes\":[{\"id\":\"start\",\"type\":\"n8n-nodes-base.manualTrigger\",\"name\":\"Manual Trigger\"},{\"id\":\"webhook\",\"type\":\"n8n-nodes-base.webhook\",\"name\":\"Webhook\"}],\"connections\":{\"Manual Trigger\":{\"main\":[[{\"node\":\"Webhook\",\"type\":\"main\",\"index\":0}]]}}}",
      "name": "Simple Webhook Workflow"
    },
    "businessContext": {
      "domain": "customer-service",
      "objectives": ["automate ticket creation", "reduce response time"],
      "constraints": ["must integrate with existing CRM", "budget under $5000"],
      "stakeholders": ["support team", "customers", "IT department"]
    },
    "options": {
      "includeBusinessAnalysis": true,
      "includeScalabilityAssessment": true,
      "includeSecurityReview": true,
      "generateRecommendations": true
    },
    "sessionId": "session_customer_service_001"
  }'
```

**Response:**
```json
{
  "success": true,
  "sessionId": "session_customer_service_001",
  "analysis": {
    "architecturalAnalysis": {
      "patterns": [
        {
          "name": "Event-Driven Trigger",
          "type": "event-driven",
          "confidence": 0.85,
          "benefits": ["Real-time processing", "Loose coupling"],
          "tradeoffs": ["Complexity in error handling", "Debugging challenges"],
          "implementationGuidance": "Consider adding retry logic and proper error handling for webhook failures"
        }
      ],
      "technicalDebt": [
        {
          "type": "maintainability",
          "severity": "medium",
          "description": "Workflow lacks error handling and validation",
          "impact": "May fail silently on invalid inputs",
          "remediation": "Add input validation and error response blocks"
        }
      ],
      "securityConsiderations": [
        {
          "type": "authentication",
          "severity": "high",
          "description": "Webhook endpoint lacks authentication",
          "remediation": "Implement API key or signature validation"
        }
      ],
      "recommendations": [
        {
          "id": "rec_001",
          "type": "security",
          "priority": "high",
          "title": "Add Webhook Authentication",
          "description": "Implement proper authentication for webhook endpoint",
          "rationale": "Prevents unauthorized access and potential abuse",
          "implementation": {
            "steps": [
              {
                "order": 1,
                "description": "Add authentication header validation",
                "estimatedTime": "2 hours"
              },
              {
                "order": 2,
                "description": "Implement signature verification",
                "estimatedTime": "3 hours"
              }
            ]
          },
          "impact": {
            "security": "positive",
            "maintainability": "neutral",
            "performance": "neutral",
            "businessValue": "high"
          },
          "effort": {
            "timeRequired": "5 hours",
            "complexity": "medium",
            "skillsRequired": ["API security", "n8n configuration"]
          }
        }
      ]
    },
    "businessAnalysis": {
      "businessProcesses": [
        {
          "name": "Ticket Creation Process",
          "description": "Automated creation of support tickets from webhook events",
          "steps": ["Receive webhook", "Validate input", "Create ticket", "Notify team"],
          "inputs": ["Customer request data", "Contact information"],
          "outputs": ["Support ticket", "Confirmation response"],
          "businessValue": "Reduces manual ticket creation time by 80%",
          "stakeholders": ["support team", "customers"]
        }
      ]
    },
    "scalabilityAnalysis": {
      "bottlenecks": [
        {
          "component": "Webhook Processing",
          "issue": "Synchronous processing may cause timeouts under high load",
          "recommendation": "Implement asynchronous processing with queue",
          "priority": "medium"
        }
      ],
      "scalabilityScore": 6.5,
      "recommendations": [
        "Add queue-based processing for high-volume scenarios",
        "Implement caching for frequently accessed data",
        "Consider horizontal scaling with load balancer"
      ]
    }
  },
  "summary": "Found 1 architectural pattern, identified 1 technical debt item, 1 security concern. Overall workflow is functional but needs security and error handling improvements.",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

This API reference provides comprehensive documentation for all available endpoints in the AI Automation Consultant system.