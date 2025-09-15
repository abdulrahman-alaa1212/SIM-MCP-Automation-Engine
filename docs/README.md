
# SIM.ai MCP Server & RAG System for Qwen Code CLI

A comprehensive **Model Context Protocol (MCP) server** and **RAG system** that integrates SIM.ai with Qwen Code CLI, enabling natural language workflow automation and project management.

## 🏗️ Architecture Overview

This project implements a **dual-layer architecture** as specified in the Arabic documentation:

### 1. **MCP Server Layer** (`src/mcp/`)
- Core MCP protocol implementation with SIM.ai tools
- Comprehensive workflow management (create, update, run, list)
- Environment variable and integration management
- RAG-powered documentation search

### 2. **RAG System** (`src/rag/`)
- ChromaDB-based vector storage for SIM.ai documentation
- Semantic chunking with proper YAML reference normalization
- Local embeddings for fast, offline documentation search
- Built-in SIM.ai workflow templates and examples

### 3. **Tools Bridge** (`src/tools/`)
- HTTP bridge for Qwen Code CLI integration via OpenAI Function-Calling
- JSON-RPC 2.0 compatible endpoints
- Template management and YAML validation
- Health monitoring and diagnostics

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+)
- **Qwen Code CLI** installed
- **SIM.ai account** (Cloud or Self-hosted)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/sim-qwen-mcp.git
cd sim-qwen-mcp

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your SIM.ai credentials
```

### Environment Configuration

Create a `.env` file:

```env
# SIM.ai Configuration
SIM_API_URL=https://api.sim.ai
SIM_API_KEY=your_sim_api_key_here

# Optional: Qwen Configuration
QWEN_API_KEY=your_qwen_api_key_here

# Optional: Custom Settings
BRIDGE_PORT=8080
QUALITY_THRESHOLD=7
```

### Complete Setup

```bash
# Run full setup (indexes docs + starts bridge)
npm run setup

# Or customize the setup
npm run setup --port=3000 --no-index  # Custom port, skip indexing
npm run setup --no-bridge             # MCP server only
npm run setup --help                  # Show all options
```

## 🔧 Usage Examples

### With Qwen Code CLI

Once the bridge is running, use natural language with Qwen:

```bash
qwen

# Project Management
> Create a new SIM.ai project called "Customer Support Automation"

# Workflow Creation
> Create a GitHub issue automation workflow that analyzes issues and responds automatically

# Template Usage  
> Show me available SIM.ai workflow templates
> Use the chat agent template to create a customer service bot

# Documentation Search
> How do I create a loop block in SIM.ai workflows?
> What are the available block types and their outputs?

# Workflow Management
> List all my SIM.ai workflows
> Run the customer-support workflow with test data
> Get the YAML definition for workflow wf_12345
```

### Direct HTTP API

```bash
# Health check
curl http://localhost:8080/health

# List available tools
curl http://localhost:8080/tools/list

# Get workflow templates
curl http://localhost:8080/templates

# Execute a tool via JSON-RPC
curl -X POST http://localhost:8080/tools/call \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": "1", 
    "method": "tools/call",
    "params": {
      "name": "create_sim_project",
      "arguments": {
        "name": "My API Project",
        "description": "Created via API"
      }
    }
  }'
```

## 📚 Available Tools & Functions

### Core SIM.ai Operations
- `sim_create_project` - Create new SIM.ai projects
- `sim_create_workflow` - Create workflows from YAML
- `sim_run_workflow` - Execute workflows with payloads
- `sim_list_workflows` - List project workflows
- `sim_get_workflow_yaml` - Retrieve workflow definitions
- `sim_set_env` - Manage environment variables

### Documentation & Templates
- `sim_search_docs` - RAG-powered documentation search
- `sim_get_templates` - List available workflow templates
- `sim_get_template` - Get specific template with YAML
- `sim_validate_yaml` - Validate workflow YAML syntax

### Integration Management
- `sim_connect_integration` - Connect external services (GitHub, Slack, etc.)

## 🎯 Workflow Templates

Pre-built templates for common automation patterns:

### 1. **Chat Agent** (`chat_agent`)
```yaml
# Basic conversational AI with customizable personality
blocks:
  - id: start
    type: starter
  - id: chat_agent  
    type: agent
    config:
      model: "gpt-4"
      prompt: "You are a helpful assistant..."
  - id: response
    type: response
```

### 2. **API Orchestrator** (`api_orchestrator`)
```yaml
# Webhook-triggered API processing pipeline
blocks:
  - id: webhook_trigger
    type: webhook
  - id: data_processor
    type: agent
  - id: external_api_call
    type: api
  - id: response
    type: response
```

### 3. **GitHub Automation** (`github_automation`)
```yaml
# Automated GitHub issue processing and response
blocks:
  - id: github_webhook
    type: webhook
  - id: issue_analyzer
    type: agent
  - id: auto_responder
    type: api
```

### 4. **Content Evaluator** (`content_evaluation`)
```yaml
# Multi-stage content quality assessment
blocks:
  - id: content_analyzer
    type: agent
  - id: quality_evaluator  
    type: evaluator
  - id: improvement_suggestions
    type: agent
```

## 🔍 RAG Documentation System

The RAG system indexes comprehensive SIM.ai documentation:

- **YAML Reference**: Complete syntax and block definitions
- **Block Types**: Agent, API, Loop, Evaluator, Response, etc.
- **Output References**: `<start.input>`, `<agent.content>`, `<api.output>`
- **Best Practices**: Naming conventions, error handling, security
- **Integration Guides**: GitHub, Slack, Webhook patterns

### Search Examples
```bash
# Search for specific concepts
npm run test-rag "how to create loops"
npm run test-rag "webhook trigger setup"  
npm run test-rag "agent block configuration"
```

## 🛠️ Development Commands

```bash
# Development
npm run dev              # Start MCP server (stdio mode)
npm run bridge           # Start HTTP bridge only
npm run build            # Compile TypeScript

# Documentation & RAG
npm run index-docs       # Index SIM.ai documentation
npm run test-rag         # Test RAG search functionality

# Qwen Integration
npm run qwen-functions   # Show Qwen function definitions
npm run setup --help     # Setup options

# Utilities
npm run clean            # Clean build artifacts
```

## 🌉 Integration Architecture

### Qwen Code CLI Integration
```
Qwen Code CLI
    ↓ (OpenAI Function-Calling)
Tools Bridge (HTTP)
    ↓ (JSON-RPC 2.0)
MCP Server
    ↓ (API Calls)
SIM.ai Platform
```

### MCP Protocol Flow
```
1. Qwen sends function call → Tools Bridge
2. Bridge converts to MCP format → MCP Server  
3. MCP Server executes tool → SIM.ai API
4. Response flows back through chain
5. Qwen receives structured result
```

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | System health check |
| `/tools/list` | GET | Available MCP tools |
| `/tools/call` | POST | Execute MCP tool (JSON-RPC) |
| `/templates` | GET | Workflow templates list |
| `/templates/{id}` | GET | Specific template details |
| `/docs` | GET | API documentation |

## 🔒 Security & Best Practices

- **Environment Variables**: Store sensitive data in `.env`
- **API Authentication**: Bearer token authentication for SIM.ai
- **YAML Validation**: Built-in syntax and structure validation
- **Error Handling**: Comprehensive error reporting and fallbacks
- **CORS Support**: Cross-origin requests enabled for web clients

## 🚀 Production Deployment

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 8080
CMD ["npm", "start"]
```

### Environment Variables
```env
NODE_ENV=production
SIM_API_URL=https://api.sim.ai
SIM_API_KEY=prod_api_key_here
BRIDGE_PORT=8080
LOG_LEVEL=info
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **SIM.ai** for the powerful workflow automation platform
- **Qwen Code CLI** for the intelligent coding interface  
- **Model Context Protocol** for the standardized tool integration
- **ChromaDB** for vector storage and semantic search
