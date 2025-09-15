# SIM-MCP: AI Automation & Workflow Engine

An advanced **Model Context Protocol (MCP) server** that integrates SIM.ai with various AI coding assistants and automation platforms.

## 🎯 Project Overview

This project provides a comprehensive automation solution that bridges SIM.ai's powerful workflow engine with modern AI development tools, enabling natural language workflow creation and management.

### Key Features

- **🔗 MCP Server Integration**: Full Model Context Protocol implementation
- **🤖 AI Assistant Bridge**: Compatible with Qwen, Claude, and other AI tools  
- **📚 RAG Documentation**: Semantic search through SIM.ai documentation
- **⚡ Workflow Templates**: Pre-built automation patterns
- **🔧 Tool Management**: Create, run, and manage SIM.ai workflows
- **🌐 HTTP API**: RESTful endpoints for external integrations

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- SIM.ai account
- Git configured

### Installation

```bash
# Clone and setup
git clone <your-repo-url>
cd SIM-MCP
npm install

# Configure environment
cp .env.example .env
# Edit .env with your SIM.ai credentials

# Run setup
npm run setup
```

## 📖 Documentation

Comprehensive documentation is available in the [`docs/`](./docs/) directory:

- [**README.md**](./docs/README.md) - Detailed technical documentation
- [**API_REFERENCE.md**](./docs/API_REFERENCE.md) - Complete API documentation  
- [**DEPLOYMENT_GUIDE.md**](./docs/DEPLOYMENT_GUIDE.md) - Production deployment guide
- [**USER-prompts.md**](./docs/USER-prompts.md) - Usage examples and prompts

## 🏗️ Project Structure

```
SIM-MCP/
├── src/
│   ├── mcp/          # MCP server implementation
│   ├── rag/          # Documentation search system
│   └── tools/        # Tool definitions and bridges
├── docs/             # Comprehensive documentation
├── .kiro/           # Kiro AI specifications
└── examples/        # Usage examples and templates
```

## 🛠️ Development

```bash
# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

ISC License - see [LICENSE](LICENSE) file for details.

---

For detailed usage instructions and API documentation, see the [docs/README.md](./docs/README.md) file.