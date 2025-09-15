# SIM-MCP Automation Engine

A PhD-level automation consulting engine that integrates SIM.ai, Qwen Code CLI, and advanced AI methodologies to provide expert-level automation consulting and workflow transformation capabilities.

## 🚀 Features

- **Advanced Workflow Analysis**: Comprehensive analysis of automation workflows with architectural pattern recognition
- **Multi-Platform Transformation**: Intelligent transformation between n8n, SIM.ai, Zapier, and Power Automate
- **PhD-Level Consulting**: Expert methodology consultation based on automation engineering best practices
- **RAG-Powered Knowledge**: Advanced knowledge retrieval system with semantic search capabilities
- **Spec-Driven Development**: Integration with GitHub Spec Kit for systematic development methodology
- **AgentScope Integration**: Multi-agent orchestration with fault tolerance and distributed execution
- **MCP Protocol**: Full Model Context Protocol support for seamless AI tool integration

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                SIM-MCP Automation Engine                    │
├─────────────────────────────────────────────────────────────┤
│  Core Engine (AutomationEngine)                            │
│  ├── MCP Server (Enhanced consulting capabilities)         │
│  ├── RAG Engine (ChromaDB + semantic search)              │
│  ├── API Router (REST endpoints)                           │
│  └── Error Handler (Unified error management)              │
├─────────────────────────────────────────────────────────────┤
│  Integration Layer                                          │
│  ├── AgentScope (Multi-agent orchestration)               │
│  ├── Spec Kit (Spec-driven development)                   │
│  ├── Convex (Real-time backend services)                  │
│  └── Qwen Code CLI (480B model integration)               │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Installation

### Prerequisites

- Node.js 18+ 
- Python 3.8+ (for AgentScope)
- Git

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd sim-mcp-automation-engine

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your configuration
# Required: SIM_API_URL, SIM_API_KEY
# Optional: QWEN_API_KEY, DASHSCOPE_API_KEY

# Build the project
npm run build

# Start the development server
npm run dev
```

### Enhanced Setup

```bash
# Run enhanced setup with all integrations
npm run setup:enhanced

# This will:
# - Install all dependencies
# - Set up AgentScope
# - Configure Spec Kit (if available)
# - Initialize ChromaDB
# - Build the project
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Required Configuration
SIM_API_URL=https://api.sim.ai
SIM_API_KEY=your_sim_api_key_here

# Optional AI Integration
QWEN_API_KEY=your_qwen_api_key_here
DASHSCOPE_API_KEY=your_dashscope_api_key_here

# Server Configuration
PORT=8080
NODE_ENV=development

# Feature Flags
ENABLE_AGENTSCOPE=true
ENABLE_SPEC_KIT=true
ENABLE_METRICS=true
```

### Advanced Configuration

- **ChromaDB**: Configure vector database path and settings
- **AgentScope**: Set up Qwen model integration and agent orchestration
- **Spec Kit**: Configure templates and SDD workflows
- **Performance**: Adjust timeouts, cache sizes, and context limits

## 📡 API Endpoints

### Core Analysis
- `POST /api/analyze` - Comprehensive workflow analysis
- `POST /api/transform` - Multi-platform workflow transformation  
- `POST /api/consult` - Expert methodology consultation
- `POST /api/validate` - Business logic validation

### Knowledge & Search
- `POST /api/knowledge/search` - Semantic knowledge search
- `GET /api/patterns` - Available architectural patterns
- `GET /api/methodologies` - Automation methodologies

### File Processing
- `POST /api/upload` - Multi-file analysis and processing

### System
- `GET /health` - System health check
- `GET /api/stats` - System statistics
- `GET /docs` - API documentation

## 🤖 MCP Integration

### Available Tools

1. **analyze_automation_workflow** - Comprehensive workflow analysis
2. **transform_workflow_platform** - Multi-platform transformation
3. **consult_automation_methodology** - Expert consultation
4. **validate_business_logic** - Business logic validation
5. **assess_scalability_patterns** - Scalability assessment
6. **search_automation_knowledge** - Knowledge base search

### Usage with Qwen Code CLI

```bash
# Start Qwen Code CLI in your project
qwen

# Use MCP tools directly
> Analyze this n8n workflow for architectural patterns:
[paste workflow JSON]

> Transform this workflow from n8n to SIM.ai format:
[paste workflow]

> What are the best practices for error handling in automation workflows?
```

## 🧠 AgentScope Integration

The engine uses AgentScope for advanced multi-agent orchestration:

- **Native Qwen Support**: Direct integration with Qwen models via DashScopeChatModel
- **Fault Tolerance**: Built-in retry mechanisms and error recovery
- **Message-Based Communication**: Efficient agent-to-agent communication
- **Distributed Execution**: Scalable multi-agent workflows

## 📋 Spec-Driven Development

Integrated GitHub Spec Kit support for systematic development:

```bash
# Generate specifications
/specify "Build an automation workflow for customer support"

# Create technical plan  
/plan "Use Node.js, TypeScript, and MCP for the implementation"

# Break down into tasks
/tasks

# Implement with AI guidance
/implement
```

## 🔍 RAG Knowledge System

Advanced knowledge retrieval with:

- **Semantic Search**: ChromaDB with BGE embeddings
- **Context Assembly**: Intelligent context window management
- **Multi-Source Knowledge**: SIM.ai docs, patterns, templates, best practices
- **Real-Time Updates**: Automatic knowledge base synchronization

## 🚀 Development

### Scripts

```bash
npm run dev          # Development server with hot reload
npm run build        # Build for production
npm run start        # Start production server
npm run test         # Run tests
npm run lint         # Lint code
npm run lint:fix     # Fix linting issues
```

### Project Structure

```
src/
├── core/                 # Core engine components
│   ├── automation-engine.ts
│   ├── error-handler.ts
│   ├── mcp/             # MCP server implementation
│   ├── rag/             # RAG engine
│   └── api/             # API router
├── utils/               # Utilities
│   ├── logger.ts
│   └── environment.ts
└── index.ts            # Application entry point
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testPathPattern=mcp-server
```

## 📊 Monitoring

### Health Checks

- `GET /health` - Overall system health
- `GET /api/stats` - Detailed system statistics
- Built-in performance monitoring
- Comprehensive error tracking

### Logging

- Structured logging with Winston
- Multiple log levels and transports
- Audit logging for security events
- Performance metrics logging

## 🔒 Security

- Helmet.js security headers
- Rate limiting
- Input validation with Joi
- Comprehensive audit logging
- Error sanitization

## 🚢 Deployment

### Docker

```bash
# Build Docker image
docker build -t sim-mcp-automation-engine .

# Run container
docker run -p 8080:8080 --env-file .env sim-mcp-automation-engine
```

### Production

1. Set `NODE_ENV=production`
2. Configure proper logging
3. Set up monitoring and alerting
4. Configure reverse proxy (nginx)
5. Set up SSL/TLS certificates

## 📚 Documentation

- [API Reference](docs/API_REFERENCE.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Contributing Guide](CONTRIBUTING.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

ISC License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **SIM.ai** for the automation platform
- **Qwen** for the advanced language models
- **AgentScope** for multi-agent orchestration
- **GitHub Spec Kit** for spec-driven development
- **ChromaDB** for vector storage and search

---

**Transform your automation workflows with AI-powered expertise.**