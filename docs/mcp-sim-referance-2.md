<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# ازاي أعمل mcp server أو RAG ل Qwen code CLI عشان أحط فيه أوامر وتوثيقات SIM.ai شبه n8n-mcp ، يعني انا عايز أخلي Qwen يقدر يعمل مشاريع SIM وكمان يعمل automations  ويعدّل ويتحكم بالكامل في حساب/مشروع SIM زي n8n mcp

بناءً على بحثي المعمق، إليك دليل شامل لإنشاء MCP server أو RAG system لدمج SIM.ai مع Qwen Code CLI:

## البنية المطلوبة

### 1. فهم النظام البيئي

**Qwen Code CLI** يدعم MCP integration من خلال Qwen-Agent framework. **SIM.ai** هو منصة مرئية لبناء AI agent workflows مشابهة لـ n8n. **n8n-MCP** يوفر مرجعية ممتازة للهندسة.[^1_1][^1_2][^1_3][^1_4][^1_5][^1_6]

### 2. المكونات الأساسية المطلوبة

```typescript
// بنية MCP Server لـ SIM.ai
interface SimMCPServer {
  // إدارة المشاريع
  projects: ProjectManager;
  // إدارة الأتمتة
  automations: AutomationManager; 
  // واجهة API
  api: SimAPIClient;
  // إدارة الوركفلو
  workflows: WorkflowManager;
}
```


## تطبيق MCP Server لـ SIM.ai

### 1. إعداد البيئة التطويرية

```bash
# إنشاء مجلد المشروع
mkdir sim-mcp-server
cd sim-mcp-server

# تثبيت Dependencies
npm init -y
npm install @modelcontextprotocol/sdk
npm install axios dotenv
npm install typescript @types/node

# إعداد TypeScript
npx tsc --init
```


### 2. إنشاء SIM API Client

```typescript
// src/sim-api-client.ts
import axios from 'axios';

export class SimAPIClient {
  private baseURL: string;
  private apiKey: string;

  constructor(baseURL: string, apiKey: string) {
    this.baseURL = baseURL;
    this.apiKey = apiKey;
  }

  // إنشاء مشروع جديد
  async createProject(projectData: any) {
    return await axios.post(`${this.baseURL}/api/projects`, projectData, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
  }

  // إدارة الوركفلو
  async createWorkflow(workflowData: any) {
    return await axios.post(`${this.baseURL}/api/workflows`, workflowData, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
  }

  // تشغيل أتمتة
  async executeAutomation(automationId: string) {
    return await axios.post(`${this.baseURL}/api/automations/${automationId}/execute`, {}, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
  }
}
```


### 3. بناء MCP Server

```typescript
// src/mcp-server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SimAPIClient } from './sim-api-client.js';

export class SimMCPServer {
  private server: Server;
  private simAPI: SimAPIClient;

  constructor() {
    this.server = new Server({
      name: 'sim-mcp',
      version: '1.0.0'
    }, {
      capabilities: {
        resources: {},
        tools: {},
        prompts: {}
      }
    });

    this.setupTools();
    this.setupResources();
  }

  private setupTools() {
    // أداة إنشاء مشروع SIM
    this.server.setRequestHandler('tools/call', async (request) => {
      if (request.params.name === 'create_sim_project') {
        const result = await this.simAPI.createProject(request.params.arguments);
        return {
          content: [{
            type: 'text',
            text: JSON.stringify(result.data)
          }]
        };
      }

      // أداة إنشاء وركفلو
      if (request.params.name === 'create_sim_workflow') {
        const result = await this.simAPI.createWorkflow(request.params.arguments);
        return {
          content: [{
            type: 'text', 
            text: `تم إنشاء الوركفلو بنجاح: ${result.data.id}`
          }]
        };
      }
    });

    // قائمة الأدوات المتاحة
    this.server.setRequestHandler('tools/list', async () => {
      return {
        tools: [
          {
            name: 'create_sim_project',
            description: 'إنشاء مشروع جديد في SIM.ai',
            inputSchema: {
              type: 'object',
              properties: {
                name: { type: 'string', description: 'اسم المشروع' },
                description: { type: 'string', description: 'وصف المشروع' }
              }
            }
          },
          {
            name: 'create_sim_workflow', 
            description: 'إنشاء وركفلو أتمتة في SIM',
            inputSchema: {
              type: 'object',
              properties: {
                workflow: { type: 'object', description: 'بيانات الوركفلو' }
              }
            }
          }
        ]
      };
    });
  }
}
```


### 4. تكامل مع Qwen Code CLI

```bash
# تثبيت Qwen-Agent مع دعم MCP
pip install -U "qwen-agent[gui,rag,code_interpreter,mcp]"
```

```python
# qwen_sim_integration.py
from qwen_agent.agents import Assistant
from qwen_agent.tools.base import BaseTool, register_tool
import json5

@register_tool('sim_project_creator')
class SimProjectCreator(BaseTool):
    description = 'إنشاء وإدارة مشاريع SIM.ai مع الأتمتة الكاملة'
    parameters = [{
        'name': 'action',
        'type': 'string', 
        'description': 'العملية المطلوبة: create_project, create_workflow, execute_automation'
    }, {
        'name': 'data',
        'type': 'object',
        'description': 'بيانات العملية'
    }]

    def call(self, params: str, **kwargs) -> str:
        action_data = json5.loads(params)
        # تنفيذ العمليات مع SIM API
        # يتم ربطها مع MCP Server
        return json5.dumps({'success': True, 'result': 'تم التنفيذ بنجاح'})

# إعداد Qwen Agent مع MCP
llm_cfg = {
    'model': 'qwen3-coder-plus',
    'model_server': 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
    'api_key': 'YOUR_QWEN_API_KEY'
}

# إعداد MCP Servers
mcp_config = {
    "mcpServers": {
        "sim": {
            "command": "node",
            "args": ["dist/mcp-server.js"],
            "env": {
                "SIM_API_URL": "https://api.sim.ai",
                "SIM_API_KEY": "your_sim_api_key"
            }
        }
    }
}

agent = Assistant(
    llm=llm_cfg,
    system_message="""أنت مساعد متخصص في بناء وإدارة مشاريع SIM.ai. 
    يمكنك إنشاء المشاريع، بناء الوركفلو، وتنفيذ الأتمتة بالكامل.""",
    function_list=['sim_project_creator'],
    mcp_servers=mcp_config
)
```


### 5. إنشاء RAG System للتوثيق

```typescript
// src/sim-documentation-rag.ts
import { ChromaClient } from 'chromadb';

export class SimDocumentationRAG {
  private chroma: ChromaClient;
  
  async indexSimDocumentation() {
    // فهرسة توثيقات SIM.ai
    const docs = await this.fetchSimDocs();
    const collection = await this.chroma.createCollection({
      name: 'sim_docs',
      metadata: { description: 'SIM.ai API and workflow documentation' }
    });
    
    await collection.add({
      documents: docs.map(d => d.content),
      metadatas: docs.map(d => ({ 
        title: d.title,
        url: d.url,
        type: d.type 
      })),
      ids: docs.map(d => d.id)
    });
  }

  async searchDocs(query: string) {
    const collection = await this.chroma.getCollection({ name: 'sim_docs' });
    return await collection.query({
      queryTexts: [query],
      nResults: 5
    });
  }
}
```


## الاستخدام العملي

### 1. إعداد Qwen مع SIM MCP

```json
// claude_desktop_config.json (يمكن تطبيقه على Qwen)
{
  "mcpServers": {
    "sim-mcp": {
      "command": "npx",
      "args": ["sim-mcp-server"],
      "env": {
        "SIM_API_URL": "https://api.sim.ai",
        "SIM_API_KEY": "your_api_key_here",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```


### 2. مثال على الاستخدام

```bash
# تشغيل Qwen مع دعم SIM
qwen
```

```
> إنشاء مشروع SIM جديد لأتمتة معالجة الإيميلات مع Gmail وSlack

> بناء وركفلو يحتوي على:
  - مراقب Gmail للإيميلات الواردة  
  - معالج AI لتصنيف الإيميلات
  - إرسال تنبيهات Slack حسب الأولوية
  - حفظ البيانات في قاعدة البيانات

> تفعيل الأتمتة وجدولة التنفيذ كل 5 دقائق
```


### 3. أوامر متقدمة

```typescript
// الأوامر المتاحة في MCP Server
const commands = {
  // إدارة المشاريع
  'sim_create_project': 'إنشاء مشروع جديد',
  'sim_list_projects': 'عرض جميع المشاريع', 
  'sim_delete_project': 'حذف مشروع',
  
  // إدارة الوركفلو  
  'sim_create_workflow': 'إنشاء وركفلو جديد',
  'sim_update_workflow': 'تحديث وركفلو موجود',
  'sim_execute_workflow': 'تنفيذ وركفلو',
  
  // المراقبة والتحليل
  'sim_get_execution_logs': 'عرض سجلات التنفيذ',
  'sim_get_analytics': 'عرض تحليلات الأداء'
};
```


## الخطوات التالية والتحسينات

### 1. تحسين الأداء

- **Caching**: حفظ مؤقت للاستعلامات المتكررة[^1_7]
- **Rate Limiting**: إدارة معدل الطلبات لـ SIM API
- **Error Handling**: معالجة أخطاء شاملة مع retry logic


### 2. إضافة ميزات متقدمة

```typescript
// إضافة Template System
interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  blocks: Block[];
  connections: Connection[];
}

// مولد Templates تلقائي
class TemplateGenerator {
  generateEmailAutomation(): WorkflowTemplate { /* ... */ }
  generateDataProcessing(): WorkflowTemplate { /* ... */ } 
  generateAPIIntegration(): WorkflowTemplate { /* ... */ }
}
```


### 3. دمج مع منصات أخرى

استناداً لخبرتك في n8n وتفضيلك للأتمتة، يمكن توسيع النظام ليدعم:

- **n8n workflows**: تحويل بين تنسيقات n8n وSIM[^1_8][^1_9]
- **Zapier integrations**: ربط مع منصات الأتمتة الأخرى
- **Custom AI models**: دعم النماذج المحلية عبر Ollama[^1_10]

هذا النهج يحقق هدفك في بناء نظام "vibe automation" متكامل يستغل قوة Qwen Code CLI مع مرونة SIM.ai، مما يمكنك من بناء SaaS عالي الجودة يستهدف السوق الأمريكي والأوروبي بفعالية.
<span style="display:none">[^1_11][^1_12][^1_13][^1_14][^1_15][^1_16][^1_17][^1_18][^1_19][^1_20][^1_21][^1_22][^1_23][^1_24][^1_25][^1_26][^1_27][^1_28][^1_29][^1_30][^1_31][^1_32][^1_33][^1_34][^1_35][^1_36][^1_37][^1_38][^1_39][^1_40][^1_41][^1_42][^1_43][^1_44][^1_45][^1_46][^1_47][^1_48][^1_49][^1_50][^1_51][^1_52][^1_53][^1_54][^1_55][^1_56]</span>

<div style="text-align: center">⁂</div>

[^1_1]: https://rits.shanghai.nyu.edu/ai/introducing-qwen-code-alibabas-open‑source-cli-for-agentic-coding-with-qwen3‑coder/

[^1_2]: https://apidog.com/blog/qwen-3-mcp-server/

[^1_3]: https://github.com/czlonkowski/n8n-mcp

[^1_4]: https://www.n8n-mcp.com

[^1_5]: https://docs.sim.ai/introduction

[^1_6]: https://www.sim.ai

[^1_7]: https://brightdata.com/blog/ai/qwen-agent-with-bright-data-mcp-server

[^1_8]: https://generect.com/blog/n8n-mcp/

[^1_9]: https://www.youtube.com/watch?v=eG7SQhmiB0M

[^1_10]: https://www.youtube.com/watch?v=jyWbD_Tp-EA

[^1_11]: https://github.com/QwenLM/qwen-code

[^1_12]: https://outilsnocode.com/ressources/sim-ai-easily-create-ai-agents-that-can-automate-anything-opensource-n8n-1756811723818x531872104446570900

[^1_13]: https://www.youtube.com/watch?v=kv57HqEb2j8

[^1_14]: https://dev.to/therealmrmumba/how-to-use-qwen3-coder-and-qwen-code-4g4p

[^1_15]: https://www.reddit.com/r/LocalLLaMA/comments/1m6rsym/qwen_code_a_commandline_ai_workflow_tool_adapted/

[^1_16]: https://www.youtube.com/watch?v=lY4rybr00o8

[^1_17]: https://qwenlm.github.io/blog/qwen3-coder/

[^1_18]: https://github.com/QwenLM/Qwen-Agent

[^1_19]: https://translate.google.com/translate?u=https%3A%2F%2Fdocs.n8n.io%2Fintegrations%2Fbuiltin%2Fcluster-nodes%2Fsub-nodes%2Fn8n-nodes-langchain.toolmcp%2F\&hl=ar\&sl=en\&tl=ar\&client=srp

[^1_20]: https://www.youtube.com/watch?v=2Abp7ghNLr8

[^1_21]: https://www.reddit.com/r/LocalLLaMA/comments/1men28l/guide_the_simple_selfhosted_ai_coding_that_just/

[^1_22]: https://n8n.io/workflows/4475-mcp-server-with-ai-agent-as-a-tool-context-reducer/

[^1_23]: https://www.youtube.com/watch?v=__1v0B_d8RM

[^1_24]: https://link.springer.com/10.1007/978-3-031-94571-7_8

[^1_25]: https://arxiv.org/abs/2505.19310

[^1_26]: https://xlink.rsc.org/?DOI=D0DT03988H

[^1_27]: https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-191

[^1_28]: https://iopscience.iop.org/article/10.3847/1538-4357/ab258d

[^1_29]: https://ieeexplore.ieee.org/document/11121691/

[^1_30]: https://dl.acm.org/doi/10.1145/3689493.3689987

[^1_31]: https://arxiv.org/abs/2402.11625

[^1_32]: https://ieeexplore.ieee.org/document/10482119/

[^1_33]: https://journalwjarr.com/node/1190

[^1_34]: https://aclanthology.org/2023.splurobonlp-1.1

[^1_35]: https://arxiv.org/pdf/2310.17372.pdf

[^1_36]: https://arxiv.org/pdf/1911.02690.pdf

[^1_37]: http://arxiv.org/pdf/2411.19687.pdf

[^1_38]: https://arxiv.org/html/2410.09829

[^1_39]: https://www.mdpi.com/2072-666X/12/7/838/pdf

[^1_40]: https://pmc.ncbi.nlm.nih.gov/articles/PMC12022683/

[^1_41]: http://arxiv.org/pdf/2407.07778.pdf

[^1_42]: http://arxiv.org/pdf/2008.11258.pdf

[^1_43]: https://arxiv.org/pdf/2401.04302.pdf

[^1_44]: https://docs.sim.ai/blocks/api

[^1_45]: https://simai.docs.pyansys.com/version/stable/api_reference.html

[^1_46]: https://simai.docs.pyansys.com

[^1_47]: https://www.simsai.io/docs

[^1_48]: https://docs.kore.ai/xo/automation/system-commands/

[^1_49]: https://developer.ansys.com/docs/simai

[^1_50]: https://docs.sim.ai/tools/github

[^1_51]: https://www.youtube.com/watch?v=_Mr-mga_hG4

[^1_52]: https://www.ansys.com/products/simai

[^1_53]: https://docs.sim.ai/blocks/agent

[^1_54]: https://github.com/simstudioai/sim

[^1_55]: https://www.linkedin.com/posts/avi-chawla_drag-and-drop-ui-to-build-ai-agent-workflows-activity-7363515568030695426-ZshB

[^1_56]: https://www.youtube.com/watch?v=EkC9Cnp2UlA

