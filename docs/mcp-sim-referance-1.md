<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# ازاي أعمل mcp server أو RAG ل Qwen code CLI عشان أحط فيه أوامر وتوثيقات SIM.ai شبه n8n-mcp ، يعني انا عايز أخلي Qwen يقدر يعمل مشاريع SIM وكمان يعمل automations  ويعدّل ويتحكم بالكامل في حساب/مشروع SIM زي n8n mcp

الحل الأنسب هو بناء طبقة أدوات مزدوجة: خادم MCP خاص بـ Sim يعرّض أدوات “إنشاء/تعديل/تشغيل” وموارد RAG من توثيقات Sim، ثم تمرير هذه الأدوات إلى Qwen Code عبر جسر أدوات OpenAI Function-Calling أو واجهة محلية بسيطة، بحيث يتمكن Qwen من إنشاء مشاريع Sim وتشغيل الأتمتة والتحكم الكامل. هذا لا يتطلب دعم MCP أصيل داخل Qwen Code، بل يستخدم جسر أدوات خفيف لربط الجانبين.

### المساران المتكاملان

- مسار MCP: خادم MCP “sim-mcp” يعرّض أدوات sim_* لإدارة المشاريع/الـ workflows، وموارد RAG من مستندات Sim ومرجع YAML الداخلي، وقوالب جاهزة، مع مصادقة لحساب Sim (Cloud أو Self-hosted).
- مسار RAG: فهرسة توثيقات Sim ومرجع YAML والبلوكات في متجهات محلية، وتقديم أداة retrieve_docs ضمن MCP، بحيث يستطيع Qwen توليد YAML workflows دقيقة استرشاداً بـ RAG.


### تصميم خادم MCP لـ Sim

- الأدوات الأساسية (Tools):
    - sim.create_workflow(name, yaml): ينشئ Workflow من ملف YAML قياسي وفق مرجع YAML في Sim.
    - sim.update_workflow(id, yaml|patch): يعدّل Workflow موجود عبر YAML كامل أو Patch.
    - sim.run_workflow(id, payload): يشغّل الـ workflow عبر Trigger مناسب (Webhook/Starter) مع payload.
    - sim.list_workflows(project?): يجلب قائمة الـ workflows وأوصافها.
    - sim.get_workflow_yaml(id): يسترجع تعريف YAML الحالي.
    - sim.set_env(key, value, scope): يضبط متغيرات البيئة للمشروع/الوركفلو.
    - sim.connect_integration(provider, credentials): يثبت تكاملات مثل GitHub/Slack/…
- الموارد (Resources):
    - resource:sim.docs: مقتطفات منظمة من توثيقات Sim الأساسية (Intro، Blocks، Triggers، YAML Reference).
    - resource:sim.yaml.examples: مكتبة قوالب YAML لـ “Chat agent”، “API orchestrator”، “Webhook-driven flow”، “Eval loop”، إلخ.
- الموجهات (Prompts):
    - prompt:design_from_spec: قالب توجيه يحول وصف أعمال إلى YAML blocks مع تسميات وconnections سليمة.

ملاحظات تنفيذ:

- مرجع YAML في Sim هو المصدر الرسمي لتخطيط البلوكات، أنواعها، وحقولها الإلزامية، لذا اجعل MCP يقرأ هذا المرجع ضمن موارد RAG ويعرضه عند التخطيط أو التصحيح.
- لتشغيل الـ workflows سحابيًا: استخدم Webhook/Schedule/Starter Triggers المعرّفة داخل Sim، ووفّر أداة sim.run_workflow التي تضرب الـ HTTP endpoint الخاص بالـ Webhook.
- للتحكم الكامل: في الاستضافة الذاتية يمكن إضافة “Management API” رفيع (BFF) داخل مثيل Sim (Next.js/Bun) يعرّض CRUD للـ workflows (Import/Export YAML) ويُستدعى من MCP بدلاً من أتمتة واجهة المستخدم.


### خادم RAG لتوثيقات Sim

- الاستخلاص: اجلب صفحات التوثيق ذات الصلة (Introduction، Blocks Schemas، YAML Reference، Triggers، Tools الشائعة، Getting Started) ونصّع Chunking دلالي (رؤوس > أقسام > جداول حقول).
- الفهرسة: استخدم Embeddings محلية سريعة (BGE-small أو Jina) لتجنب الاعتماد على مزوّد خارجي، وسجّل حقول meta: {page, section, heading, url_hint}.
- الاسترجاع: أداة retrieve_docs(query, k, filters?) تُعيد chunks مصنّفة بالثقة وروابط الأقسام، مع Post-processing يوحّد أسماء الحقول إلى صيغ YAML المعتمدة في Sim.
- التطبيع: ضمّن “قواعد تطبيع” لتسميات البلوكات ومخرجاتها مثل <start.input>، agent.content، api.output… كي تُنتج مراجع YAML دقيقة.


### الجسر مع Qwen Code CLI

- بما أن Qwen Code يعمل عبر واجهة متوافقة مع OpenAI Function-Calling، عرّف مجموعة وظائف sim_* محليًا تستدعي خادم MCP عبر HTTP/stdio.
- الجسر البسيط:
    - خدمة محلية “qwen-tools-bridge” تتيح endpoints مثل POST /tools/call {name, args} وتحوّلها إلى طلب MCP، ثم تعيد النتيجة إلى جلسة Qwen Code.
    - ملف تعريف أدوات tools.json يصف functions (name, description, parameters JSON Schema)، وداخل سكربت الجسر تُترجم كل function إلى call MCP.
- نمط العمل:
    - يبدأ Qwen Code جلسة “vibe coding”؛ عند الحاجة لإنشاء/تعديل/تشغيل، سيستدعي function sim_*، والتي تُنفّذ فعلياً في MCP ثم تُرجِع النتائج؛ وعند البحث في التوثيق، يستدعي retrieve_docs لإرفاق مقتطفات ذات صلة قبل توليد YAML.


### بايبلاين GitOps اختياري

- لتوسيع الضبط الإنتاجي، خزّن YAML workflows في مستودع Git (قوالب/أمثلة/بيئات).
- عند Merge، شغّل Action يحدّث مثيل Sim عبر Endpoint Import/Sync (في الاستضافة الذاتية) أو Pipeline داخلي (Function Block يقوم بالـ Import).
- يمنح ذلك مراجعات وشهادات تغيير واضحة، ويجعل Qwen يولّد Pull Requests آليًا بدلاً من تعديل مباشر.


### مثال هيكل خادم MCP (TypeScript، JSON-RPC stdio)

```ts
#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';
import { z } from 'zod';
import { SimClient } from './sim-client';       // طبقة SDK لواجهات Sim (Webhook/Import/Export)
import { RagStore } from './rag-store';         // تخزين واسترجاع المقاطع المفهرسة

const rl = createInterface({ input: stdin, output: stdout });
const sim = new SimClient(process.env.SIM_BASE_URL!, process.env.SIM_TOKEN!);
const rag = new RagStore('./index');            // مسار فهرس المتجهات

type JsonRpc = { id: string|number; method: string; params?: any; };

const tools = {
  'sim.create_workflow': {
    schema: z.object({ name: z.string(), yaml: z.string() }),
    handler: async (p:any)=> sim.createWorkflow(p.name, p.yaml),
  },
  'sim.update_workflow': {
    schema: z.object({ id: z.string(), yaml: z.string().optional(), patch: z.any().optional() }),
    handler: async (p:any)=> sim.updateWorkflow(p.id, p.yaml, p.patch),
  },
  'sim.run_workflow': {
    schema: z.object({ id: z.string(), payload: z.record(z.any()).default({}) }),
    handler: async (p:any)=> sim.runWorkflow(p.id, p.payload),
  },
  'sim.list_workflows': {
    schema: z.object({ project: z.string().optional() }),
    handler: async (p:any)=> sim.listWorkflows(p.project),
  },
  'sim.get_workflow_yaml': {
    schema: z.object({ id: z.string() }),
    handler: async (p:any)=> sim.getWorkflowYaml(p.id),
  },
  'sim.set_env': {
    schema: z.object({ key: z.string(), value: z.string(), scope: z.enum(['project','workflow']).default('project'), workflowId: z.string().optional() }),
    handler: async (p:any)=> sim.setEnv(p),
  },
  'retrieve_docs': {
    schema: z.object({ query: z.string(), k: z.number().default(6) }),
    handler: async (p:any)=> rag.search(p.query, p.k),
  },
};

function send(result:any, id:any){ stdout.write(JSON.stringify({ jsonrpc:'2.0', id, result })+'\n'); }
function sendErr(error:any, id:any){ stdout.write(JSON.stringify({ jsonrpc:'2.0', id, error:{ code:-32000, message: String(error) } })+'\n'); }

rl.on('line', async line=>{
  try{
    const msg = JSON.parse(line) as JsonRpc;
    const tool = tools[msg.method as keyof typeof tools];
    if(!tool) return sendErr('Unknown method', msg.id);
    const args = tool.schema.parse(msg.params ?? {});
    const res = await tool.handler(args);
    send(res, msg.id);
  }catch(e){ sendErr(e, undefined); }
});
```


### مثال طبقة SimClient (خيارات تنفيذ)

- سحابي (Cloud):
    - تشغيل: يستدعي Webhook URL الخاص بالـ workflow (تُنشئه من داخل Sim) مع Bearer token مُهيّأ.
    - إنشاء/تعديل: إن لم يتوفر Import API عام، أنشئ BFF داخلي في الاستضافة الذاتية، أو استخدم Playwright Automation كخطة بديلة مؤقتة (login → New Workflow → paste YAML → Save).
- استضافة ذاتية:
    - أضِف Route آمن في Next.js (App Router) مثل POST /api/admin/workflows/import يقبل YAML ويكتب للسجلّ/القاعدة عبر خدمات التطبيق، ثم استدعِه من MCP.

مثال تنفيذ run_workflow عبر Webhook:

```ts
import fetch from 'node-fetch';
export class SimClient {
  constructor(private base:string, private token:string){}
  async runWorkflow(id:string, payload:any){
    const url = `${this.base}/api/webhooks/${id}`;
    const r = await fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization': `Bearer ${this.token}` }, body: JSON.stringify(payload||{}) });
    const data = await r.json().catch(()=> ({}));
    return { status: r.status, data };
  }
  // باقي الدوال: createWorkflow/updateWorkflow/getWorkflowYaml حسب بيئة النشر (BFF أو أتمتة UI مؤقتة)
}
```


### مثال جسر أدوات Qwen Code

- فكرة: ملف bridge يحوّل Function-Calling إلى استدعاء MCP محلّي.
- تعريف وظائف JSON Schema مطابق لأدوات MCP، والتنفيذ يضرب MCP عبر stdio أو HTTP.
- تشغيل Qwen Code مع هذا الجسر بحيث عند استدعاء function sim.create_workflow يُنفّذ نداء MCP ويرجع النتيجة إلى النموذج.

مثال هيكل bridge (مقتطف):

```ts
import { callMcp } from './mcp-client';

export const functions = [
  {
    name: 'sim_create_workflow',
    description: 'Create a Sim workflow from YAML',
    parameters: {
      type:'object',
      properties:{ name:{type:'string'}, yaml:{type:'string'} },
      required:['name','yaml']
    },
    handler: async (args:any)=> callMcp('sim.create_workflow', args)
  },
  // ... بقية الوظائف
];

// export into the CLI runtime, أو اربطها عبر واجهة التوسعات التي يستخدمها Qwen Code
```

ملاحظة عملية: إن لم تتوفر نقطة إدراج أدوات مخصّصة داخل qwen-code مباشرة، شغّل “وكيل محلي” يقدّم HTTP endpoints كوظائف، ثم استخدم جلسة Qwen Code “vibe coding” مع سكربت رفيع يستدعي هذه الوظائف عبر fetch عندما يكتشف النموذج حاجة لأداة (نمط Agent loop بسيط حول qwen-code).

### قوالب YAML جاهزة للانطلاق

- Agent + Tools: وكيل محادثة يستخدم Tools (API/Function) مع Response block منسّق، وEvaluator لاختبار المخرجات.
- Webhook In → Agent → API Out: سيناريو أتمتة تقبل حدث خارجي وتنتج نداءات REST/Slack/GitHub.
- Orchestrator: Router ذكي يختار مسار تنفيذ مختلف حسب نوع الطلب، مع Loop لمعالجة عناصر متعددة.
- Eval \& Safeguards: تشغيل Evaluator على المخرجات وإعادة المحاولة تلقائياً إذا سقطت الجودة تحت عتبة.

نقطة دقة: مرجع YAML في Sim يستعمل تسميات قياسية للمخرجات مثل <start.input>، agent.content، api.output، loop.results… احرص أن الـ MCP يعيد كتابة أي مخرجات توليدية إلى هذه الصيغ حتى لا تفشل المصادقة أثناء الاستيراد.

### أفضل ممارسات وأمان

- لا تمنح أدوات MCP صلاحيات تدميرية بلا حماية: طبّق allowlist على عمليات الحذف/تعديل الإنتاج، واشترط confirm=true صريحًا.
- استخدم بيئة “staging” في Sim لاختبار أي تعديل قبل نقله للإنتاج، مع نسخ احتياطي للـ YAML.
- وثّق الـ invariants: قواعد تسمية البلوكات، سياسة الـ env vars، وقواعد الربط بين blocks، لتقليل الانحرافات عند توليد YAML تلقائي.
- أرفق RAG-Context مقتضبًا وعالي الصلة؛ تجنّب إغراق السياق بوثائق كاملة.


### خارطة طريق تنفيذية

1) تحديد سطح API: اختر BFF آمن في الاستضافة الذاتية (مُفضّل) أو أتمتة واجهة باستخدام Playwright مؤقتاً، وحدّد Webhook URLs للتشغيل.
2) بناء خادم MCP: الأدوات sim_*, الموارد docs/examples، وأداة retrieve_docs.
3) فهرسة RAG: إدخال صفحات التوثيق والمرجع YAML إلى فهرس متجهات مع Chunking دلالي وقواعد تطبيع.
4) إعداد الجسر لـ Qwen: وظائف Function-Calling تحيل إلى MCP، أو وكيل HTTP محلي بسيط.
5) قوالب YAML أساسية: جهّز 3–5 قوالب راسخة تُستخدم كبذور يملؤها النموذج ويعدّلها.
6) CI/GitOps: مستودع YAML + Action للنشر إلى بيئات Sim.
7) حواجز أمان: مراجعة بشرية إلزامية قبل Apply على الإنتاج، مع “what will change” diff.

في حال الرغبة، يمكن توفير حزمة أولية (Boilerplate) للخادم “sim-mcp”، وفهارس RAG، والجسر لـ Qwen، وقوالب YAML إنتاجية، مع تعليمات تشغيل خطوة بخطوة وتجارب تحقق تلقائي على كل أداة قبل فتحها للوكلاء.
<span style="display:none">[^1_1][^1_10][^1_11][^1_12][^1_13][^1_14][^1_15][^1_16][^1_17][^1_18][^1_19][^1_2][^1_20][^1_21][^1_22][^1_23][^1_24][^1_25][^1_26][^1_27][^1_28][^1_29][^1_3][^1_30][^1_31][^1_32][^1_33][^1_34][^1_35][^1_36][^1_37][^1_38][^1_39][^1_4][^1_40][^1_41][^1_42][^1_43][^1_44][^1_45][^1_46][^1_47][^1_48][^1_49][^1_5][^1_50][^1_51][^1_52][^1_53][^1_54][^1_55][^1_56][^1_57][^1_58][^1_59][^1_6][^1_60][^1_61][^1_62][^1_63][^1_64][^1_65][^1_66][^1_67][^1_68][^1_69][^1_7][^1_70][^1_71][^1_72][^1_73][^1_74][^1_75][^1_76][^1_77][^1_78][^1_79][^1_8][^1_80][^1_81][^1_82][^1_83][^1_9]</span>

<div style="text-align: center">⁂</div>

[^1_1]: https://www.semanticscholar.org/paper/725bb3e5b9d1afe2e01fbee7fd263f6038ebef65

[^1_2]: http://biorxiv.org/lookup/doi/10.1101/2024.04.22.590599

[^1_3]: https://www.semanticscholar.org/paper/153e3227cdc8e8b54034b6166a468bd751e117cc

[^1_4]: https://arxiv.org/abs/2507.16044

[^1_5]: https://www.ijsrp.org/research-paperhttps://www.ijsrp.org/research-paper-0725.php?rp=P16313881-0725.php?rp=P16313881

[^1_6]: https://www.semanticscholar.org/paper/338b6be46bde60261edfbdf0903914827a5bdba8

[^1_7]: https://arxiv.org/abs/2506.23474

[^1_8]: https://www.semanticscholar.org/paper/d8e93aeb40e98241dfd906d501e10f06598f6e7d

[^1_9]: https://www.ijraset.com/best-journal/agentic-frameworks-for-intelligent-interfaces-applications-and-implementations-in-the-indian-demographic-context

[^1_10]: https://www.semanticscholar.org/paper/278d12fdeb3fe3e5ad1e50fffb9ec8839de324c0

[^1_11]: https://github.com/czlonkowski/n8n-mcp

[^1_12]: https://github.com/nerding-io/n8n-nodes-mcp

[^1_13]: https://github.com/leonardsellem/n8n-mcp-server

[^1_14]: https://n8n.io/workflows/3635-build-your-own-github-mcp-server/

[^1_15]: https://github.com/S17S17/n8n-mcp-server

[^1_16]: https://en.wikipedia.org/wiki/Model_Context_Protocol

[^1_17]: https://rits.shanghai.nyu.edu/ai/introducing-qwen-code-alibabas-open‑source-cli-for-agentic-coding-with-qwen3‑coder/

[^1_18]: https://www.youtube.com/watch?v=eG7SQhmiB0M

[^1_19]: https://github.com/illuminaresolutions/n8n-mcp-server

[^1_20]: https://www.philschmid.de/mcp-introduction

[^1_21]: https://qwenlm.github.io/blog/qwen3-coder/

[^1_22]: https://www.youtube.com/watch?v=lY4rybr00o8

[^1_23]: https://community.n8n.io/t/n8n-cloud-platform-mcp-client-to-github-remote-mcp-server/141938

[^1_24]: https://modelcontextprotocol.io/specification/2025-06-18

[^1_25]: https://github.com/QwenLM/qwen-code

[^1_26]: https://translate.google.com/translate?u=https%3A%2F%2Fdocs.n8n.io%2Fintegrations%2Fbuiltin%2Fcluster-nodes%2Fsub-nodes%2Fn8n-nodes-langchain.toolmcp%2F\&hl=ar\&sl=en\&tl=ar\&client=srp

[^1_27]: https://github.com/salacoste/mcp-n8n-workflow-builder

[^1_28]: https://spec.modelcontextprotocol.io

[^1_29]: https://www.youtube.com/watch?v=kv57HqEb2j8

[^1_30]: https://www.youtube.com/watch?v=__1v0B_d8RM

[^1_31]: https://link.springer.com/10.1007/978-3-031-94571-7_8

[^1_32]: https://arxiv.org/abs/2505.19310

[^1_33]: https://xlink.rsc.org/?DOI=D0DT03988H

[^1_34]: https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-191

[^1_35]: https://iopscience.iop.org/article/10.3847/1538-4357/ab258d

[^1_36]: https://ieeexplore.ieee.org/document/11121691/

[^1_37]: https://dl.acm.org/doi/10.1145/3689493.3689987

[^1_38]: https://arxiv.org/abs/2402.11625

[^1_39]: https://ieeexplore.ieee.org/document/10482119/

[^1_40]: https://journalwjarr.com/node/1190

[^1_41]: https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/aisy.202200014

[^1_42]: https://aclanthology.org/2023.splurobonlp-1.1

[^1_43]: https://arxiv.org/pdf/2310.17372.pdf

[^1_44]: https://arxiv.org/pdf/1911.02690.pdf

[^1_45]: https://arxiv.org/pdf/2310.06858.pdf

[^1_46]: https://arxiv.org/html/2410.09829

[^1_47]: https://pmc.ncbi.nlm.nih.gov/articles/PMC12022683/

[^1_48]: http://arxiv.org/pdf/2407.07778.pdf

[^1_49]: http://arxiv.org/pdf/2008.11258.pdf

[^1_50]: https://arxiv.org/pdf/2401.04302.pdf

[^1_51]: https://docs.sim.ai/blocks/api

[^1_52]: https://simai.docs.pyansys.com/version/stable/api_reference.html

[^1_53]: https://docs.sim.ai/introduction

[^1_54]: https://simai.docs.pyansys.com

[^1_55]: https://github.com/simstudioai/sim

[^1_56]: https://github.com/DimensionLab/simlai-docs

[^1_57]: https://www.youtube.com/watch?v=Pn2PHyhksPE

[^1_58]: https://www.simsai.io/docs

[^1_59]: https://docs.siml.ai

[^1_60]: https://github.com/aliyun/SimAI

[^1_61]: https://developer.ansys.com/docs/simai

[^1_62]: https://github.com/simstudioai

[^1_63]: https://www.sim.ai

[^1_64]: https://docs.sim.ai/tools/github

[^1_65]: https://docs.sim.ai/getting-started

[^1_66]: https://github.com/simai

[^1_67]: http://cds.cern.ch/record/865533

[^1_68]: https://www.semanticscholar.org/paper/43039ecb64821b6c4d0bb1c80b04cdcd882eb4ab

[^1_69]: https://docs.sim.ai/triggers/webhook

[^1_70]: https://docs.sim.ai/tools/webhook

[^1_71]: https://docs.sim.ai/tools/clay

[^1_72]: https://docs.sim.ai/tools/telegram

[^1_73]: https://docs.sim.ai/triggers/starter

[^1_74]: https://docs.sim.ai/execution/basics

[^1_75]: https://www.youtube.com/watch?v=GB2RZ25HTD8

[^1_76]: https://docs.sim.ai/tools/slack

[^1_77]: https://docs.sim.ai/yaml

[^1_78]: https://docs.sim.ai/yaml/blocks

[^1_79]: https://www.youtube.com/watch?v=38LjMsfxraw

[^1_80]: https://www.youtube.com/watch?v=UpGKEgGpdGY

[^1_81]: https://www.youtube.com/watch?v=8OA_ag1MuR0

[^1_82]: https://www.youtube.com/watch?v=OUM1XUo1YPA

[^1_83]: https://www.youtube.com/watch?v=Hs89msXJiIc

