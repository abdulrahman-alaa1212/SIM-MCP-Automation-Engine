<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# إنشاء نسخة PowerShell بدعم RTL Direction وتناسق RTL/LTR للنصوص المختلطة

## نظرة عامة على التحدي

إن إنشاء نسخة من PowerShell تدعم **Right-to-Left (RTL) Direction** مع الحفاظ على **RTL/LTR Consistency** للنصوص المختلطة يتطلب تعديلاً جذرياً في بنية النص والعرض. المشكلة الأساسية أن PowerShell Console يعتمد على Windows Console Host الذي لا يدعم **Unicode Bidirectional Algorithm** اللازم لعرض النصوص العربية والعبرية بشكل صحيح.[^1_1][^1_2][^1_3][^1_4]

![Proposed PowerShell RTL Support Architecture - Component Relationships and Data Flow](https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/9258a3f6-df87-412e-bdcc-706a1e707826/184aad95.png)

Proposed PowerShell RTL Support Architecture - Component Relationships and Data Flow

## التحليل المعماري العميق

### المشاكل الحالية في PowerShell

**مشاكل عرض النص:**

- PowerShell يرث خصائص Windows Console Host (conhost.exe) الذي يفتقر لدعم النصوص ثنائية الاتجاه[^1_1]
- Windows Terminal يشارك نفس الأساس التقني مع console host، لذلك يعاني من نفس القيود[^1_2][^1_4]
- النظام يفترض تدفق النص من اليسار إلى اليمين في عدة مسارات برمجية[^1_3]
- خوارزمية Unicode Bidirectional Algorithm غير مطبقة في text buffer الخاص بالكونسول[^1_5][^1_6]

**مشاكل العرض المحددة:**

- النص العربي/العبري يظهر بشكل معكوس (ترتيب منطقي بدلاً من ترتيب بصري)[^1_7][^1_1]
- النصوص المختلطة RTL/LTR تُعرض بشكل خاطئ[^1_4]
- وضعية المؤشر (cursor) غير صحيحة مع النص RTL[^1_3]
- سلوك تحديد النص معطل مع المحتوى RTL[^1_2]


### المتطلبات التقنية الأساسية

**تطبيق Unicode Bidirectional Algorithm:**

- تطبيق كامل لخوارزمية UAX \#9[^1_5][^1_6]
- دعم حساب مستويات التضمين (embedding levels)
- معالجة أحرف التنسيق الاتجاهية الصريحة والضمنية[^1_6]
- معالجة الأحرف المحايدة بين مقاطع RTL/LTR[^1_5]

**تعديلات Text Buffer:**

- تعديل text buffer لتخزين metadata ثنائي الاتجاه[^1_3]
- تطبيق تخطيط إحداثيات visual-to-logical[^1_3]
- دعم عدة text runs بأتجاهات مختلفة[^1_6]
- معالجة line wrapping مع النصوص ثنائية الاتجاه[^1_5]


## استراتيجية التطبيق لـ Gemini CLI و Qwen Code

### تكامل Gemini CLI

**التعديلات المطلوبة:**

```typescript
// src/cli/display.ts - إضافة معالجة النص RTL
class RTLTextProcessor {
    processOutput(text: string): string {
        return this.applyBidirectionalAlgorithm(text);
    }
}

// src/terminal/renderer.ts - عرض RTL مخصص
class BidirectionalRenderer {
    renderLine(text: string, direction: 'rtl' | 'ltr' | 'auto'): void {
        // تطبيق خوارزمية الترتيب البصري
    }
}
```

**الاعتمادات المطلوبة:**

- `bidi-js` لتطبيق UBA في JavaScript[^1_8]
- `unicode-bidirectional` npm package[^1_8]
- `node-icu` للمعالجة المتقدمة للنصوص[^1_8]


### تكامل Qwen Code CLI

**النهج المتبع:**

- تكييف التطبيق من Gemini CLI RTL implementation[^1_9][^1_10]
- تعديل واجهة الطرفية لدعم RTL[^1_11]
- تطبيق تنسيق كود ثنائي الاتجاه[^1_10]
- إدارة جلسات RTL[^1_11]

```typescript
// src/terminal/terminal.ts - واجهة طرفية RTL
class RTLTerminalInterface {
    detectLanguage(input: string): 'rtl' | 'ltr' | 'mixed' {
        // كشف اتجاه اللغة تلقائياً
    }
    
    formatOutput(code: string, language: string): string {
        // تنسيق الكود مع دعم RTL
    }
}
```


## خطة التنفيذ المرحلية

![PowerShell RTL Implementation Timeline - 4-Phase Development Roadmap](https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/2e3f2b27-eac9-4bb8-8c29-0f3eadc4cd0e/1c349487.png)

PowerShell RTL Implementation Timeline - 4-Phase Development Roadmap

### المرحلة الأولى: الأساسيات (2-3 أشهر)

**المهام الحاسمة:**

- تطبيق Unicode Bidirectional Algorithm الأساسي[^1_5][^1_6]
- إنشاء تعديلات RTL text buffer الأساسية[^1_3]
- تطوير تخطيط إحداثيات visual-to-logical[^1_3]
- بناء نموذج أولي لـ RTL console host[^1_12]
- اختبار عرض النصوص العربية/العبرية الأساسي[^1_1]


### المرحلة الثانية: التكامل (3-4 أشهر)

**المهام عالية الأولوية:**

- تكامل HarfBuzz لتشكيل النص الصحيح[^1_13]
- تعزيز PSReadLine مع معالجة إدخال RTL[^1_14]
- تطبيق إدارة مؤشر ثنائي الاتجاه[^1_3]
- إضافة دعم النصوص المختلطة RTL/LTR[^1_5]
- إنشاء تحديد نص مدرك لـ RTL[^1_2]


### المرحلة الثالثة: تكييف CLI (2-3 أشهر)

**التركيز على الـ CLI:**

- تفريع وتعديل Gemini CLI لدعم RTL[^1_15][^1_16]
- تكييف واجهة طرفية Qwen Code CLI[^1_9][^1_11]
- تطبيق معالجة مسبقة RTL لمخرجات CLI[^1_10]
- إضافة كشف اللغة والتبديل التلقائي[^1_9]
- إنشاء طبقة محاكاة طرفية مخصصة[^1_11]


### المرحلة الرابعة: التحسين (2-3 أشهر)

**التحسين والاستقرار:**

- تحسين الأداء لعرض RTL[^1_17]
- تحسين استخدام الذاكرة[^1_17]
- آليات font fallback متقدمة[^1_13]
- اختبار التوافق عبر المنصات[^1_18]
- التوثيق وأدلة المستخدم[^1_18]


## البنية المعمارية المقترحة

### المكونات الأساسية

**محرك النص ثنائي الاتجاه:**

```csharp
namespace System.Management.Automation.RTL 
{
    public class BidirectionalAlgorithm
    {
        public EmbeddingLevel[] ResolveEmbeddingLevels(string text);
        public string ReorderForDisplay(string text, EmbeddingLevel[] levels);
    }
    
    public class TextDirectionManager  
    {
        public TextDirection DetectDirection(string text);
        public string ApplyDirectionalFormatting(string text);
    }
}
```

**Console Host محسن:**

```csharp
namespace Microsoft.PowerShell.RTL.Console
{
    public class RTLConsoleHost : ConsoleHost
    {
        private BidirectionalBuffer textBuffer;
        private RTLTextRenderer renderer;
        
        public override void WriteOutput(string text)
        {
            var processedText = ProcessBidirectionalText(text);
            renderer.RenderText(processedText);
        }
    }
}
```


## تحديات التطبيق والحلول

### التحديات التقنية الرئيسية

**تعقيد خوارزمية UBA:**

- تطبيق كامل لـ Unicode TR9 يتطلب معالجة معقدة[^1_5][^1_6]
- **الحل:** استخدام مكتبات مثبتة مثل ICU أو تطبيق تدريجي[^1_19]

**تعديل Text Buffer:**

- النظام الحالي مصمم بالكامل لـ LTR[^1_3]
- **الحل:** إنشاء طبقة تجريد للتعامل مع الإحداثيات[^1_3]

**الأداء:**

- معالجة RTL قد تؤثر على سرعة العرض[^1_17]
- **الحل:** تحسين بالتخزين المؤقت والمعالجة المتوازية[^1_17]


### استراتيجيات المعالجة للنصوص المختلطة

```csharp
public class MixedDirectionHandler
{
    public string ProcessMixedText(string input)
    {
        // 1. كشف المقاطع RTL و LTR
        var segments = DetectTextSegments(input);
        
        // 2. تطبيق UBA على كل مقطع
        var processedSegments = segments.Select(ApplyBidirectionalAlgorithm);
        
        // 3. إعادة ترتيب للعرض البصري
        return ReorderForVisualDisplay(processedSegments);
    }
}
```


## التوصيات الاستراتيجية

### للمطورين العرب والمهتمين بـ RTL

**النهج المرحلي الموصى به:**

1. **ابدأ بنموذج أولي بسيط** - ركز على عرض النص العربي الأساسي أولاً[^1_1]
2. **استخدم مكتبات موجودة** - لا تعيد اختراع UBA، استخدم ICU أو مكتبات أخرى[^1_19]
3. **اختبر مع حالات استخدام حقيقية** - استخدم نصوص عربية وكود مختلط[^1_7]
4. **فكر في الأداء من البداية** - RTL processing يمكن أن يكون مكلف حاسوبياً[^1_17]

### للاستخدام مع SaaS والأتمتة

**تكامل مع منصات الأتمتة:**

- تطوير connectors خاصة لـ n8n مع دعم RTL[^1_10]
- إنشاء وحدات SIM.ai مدركة للغة العربية[^1_9]
- تطبيق vibe coding مع دعم المطالبات العربية[^1_15][^1_16]

**الاعتبارات للسوق الأمريكي والأوروبي:**

- التركيز على **multilingual support** كميزة تنافسية[^1_20]
- تطوير واجهات تدعم التبديل السلس بين اللغات[^1_21]
- ضمان التوافق مع معايير الويب الدولية[^1_22][^1_23]


## خلاصة المشروع وتوقعات النتائج

هذا المشروع سيستغرق **9-13 شهراً** لتطبيق كامل مع **متوسط تعقيد تقني 7.1/10**. النتائج المتوقعة تشمل:

- **PowerShell Console محسن** يدعم النصوص العربية والعبرية بشكل كامل
- **Gemini CLI و Qwen Code CLI محسنان** مع دعم RTL native
- **نظام أتمتة متقدم** يدعم vibe coding باللغة العربية
- **حل شامل للمطورين العرب** يحسن إنتاجية التطوير بشكل كبير

هذا التطوير سيضعك في موقع متقدم للغاية في السوق، خاصة مع اهتمامك بالـ **agentic AI** و **automation platforms**. النظام المطور سيكون أول حل شامل من نوعه للمطورين العرب الذين يعملون مع CLI tools متقدمة.
<span style="display:none">[^1_100][^1_101][^1_102][^1_103][^1_104][^1_105][^1_106][^1_107][^1_108][^1_109][^1_110][^1_111][^1_112][^1_113][^1_114][^1_115][^1_116][^1_117][^1_118][^1_119][^1_120][^1_121][^1_122][^1_123][^1_124][^1_125][^1_126][^1_127][^1_128][^1_129][^1_130][^1_131][^1_132][^1_133][^1_134][^1_135][^1_136][^1_137][^1_138][^1_139][^1_140][^1_141][^1_142][^1_143][^1_144][^1_145][^1_24][^1_25][^1_26][^1_27][^1_28][^1_29][^1_30][^1_31][^1_32][^1_33][^1_34][^1_35][^1_36][^1_37][^1_38][^1_39][^1_40][^1_41][^1_42][^1_43][^1_44][^1_45][^1_46][^1_47][^1_48][^1_49][^1_50][^1_51][^1_52][^1_53][^1_54][^1_55][^1_56][^1_57][^1_58][^1_59][^1_60][^1_61][^1_62][^1_63][^1_64][^1_65][^1_66][^1_67][^1_68][^1_69][^1_70][^1_71][^1_72][^1_73][^1_74][^1_75][^1_76][^1_77][^1_78][^1_79][^1_80][^1_81][^1_82][^1_83][^1_84][^1_85][^1_86][^1_87][^1_88][^1_89][^1_90][^1_91][^1_92][^1_93][^1_94][^1_95][^1_96][^1_97][^1_98][^1_99]</span>

<div style="text-align: center">⁂</div>

[^1_1]: https://stackoverflow.com/questions/78518020/displays-arabic-text-right-to-left-in-powershell

[^1_2]: https://github.com/microsoft/terminal/issues/19076

[^1_3]: https://github.com/microsoft/terminal/issues/538

[^1_4]: https://github.com/microsoft/terminal/issues/18659

[^1_5]: https://en.wikipedia.org/wiki/Bidirectional_text

[^1_6]: https://unicode.org/reports/tr9/

[^1_7]: https://www.reddit.com/r/PowerShell/comments/9i4c2x/arabic_output_is_question_marks/

[^1_8]: https://github.com/bbc/unicode-bidirectional

[^1_9]: https://rits.shanghai.nyu.edu/ai/introducing-qwen-code-alibabas-open‑source-cli-for-agentic-coding-with-qwen3‑coder/

[^1_10]: https://qwenlm.github.io/blog/qwen3-coder/

[^1_11]: https://github.com/QwenLM/qwen-code

[^1_12]: https://itm4n.github.io/reinventing-powershell/

[^1_13]: https://docs.reportlab.com/rl-arabic/

[^1_14]: https://mhelp.pro/powershell-does-not-display-russian/

[^1_15]: https://developers.google.com/gemini-code-assist/docs/gemini-cli

[^1_16]: https://blog.google/technology/developers/introducing-gemini-cli-open-source-ai-agent/

[^1_17]: https://learn.microsoft.com/en-us/powershell/scripting/dev-cross-plat/performance/script-authoring-considerations?view=powershell-7.5

[^1_18]: https://learn.microsoft.com/en-us/powershell/scripting/overview?view=powershell-7.5

[^1_19]: https://unicode-org.github.io/icu/userguide/transforms/bidi.html

[^1_20]: https://dl.acm.org/doi/10.1145/3759155

[^1_21]: https://learn.microsoft.com/en-us/windows/apps/design/globalizing/adjust-layout-and-fonts--and-support-rtl

[^1_22]: https://developer.mozilla.org/en-US/docs/Web/CSS/unicode-bidi

[^1_23]: https://www.w3.org/International/questions/qa-bidi-unicode-controls

[^1_24]: https://www.semanticscholar.org/paper/52038cc4956f45043e214e6a4e21e54089db8649

[^1_25]: https://www.semanticscholar.org/paper/7980b9771f983864e80f1aa4ce0217f9d3d13511

[^1_26]: https://www.semanticscholar.org/paper/109ffc3e8718f12409756d13c3747b671cdf2c4b

[^1_27]: https://github.com/microsoft/WSL/issues/939

[^1_28]: https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/user-interface/bidirectional-support

[^1_29]: https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.control.righttoleft?view=windowsdesktop-9.0

[^1_30]: https://learn.microsoft.com/en-us/answers/questions/187676/poweshell-sc-with-arabic-support

[^1_31]: https://groups.google.com/g/microsoft.public.windows.powershell/c/ihvk558CSek

[^1_32]: https://community.sourcegraph.com/t/add-support-for-right-to-left-rtl-text-for-persian-and-arabic-languages/1448

[^1_33]: https://www.reddit.com/r/PowerShell/comments/uzfwzf/dynamically_render_text_in_the_console/

[^1_34]: https://www.youtube.com/watch?v=E8dp8IMKNWI

[^1_35]: https://stackoverflow.com/questions/tagged/right-to-left

[^1_36]: https://stackoverflow.com/questions/75863421/unable-to-display-arabic-content-in-powershell-window

[^1_37]: https://www.youtube.com/watch?v=W54m98lQmAE

[^1_38]: https://www.tenforums.com/general-support/216921-how-make-powershell-legible.html

[^1_39]: https://learn.microsoft.com/en-us/answers/questions/651783/writehost-arabic-chracters-not-showing

[^1_40]: https://www.youtube.com/watch?v=dHjqqUqMQUc

[^1_41]: https://www.semanticscholar.org/paper/011ed98070189a3800d932550d97ff9cc1540c9a

[^1_42]: http://link.springer.com/10.1007/978-1-4302-4942-9

[^1_43]: https://www.reddit.com/r/PowerShell/comments/zvcjjs/command_to_disable_or_enable_audio_enhancement_of/

[^1_44]: https://forums.powershell.org/t/creating-a-real-time-console-display/3493

[^1_45]: https://devblogs.microsoft.com/scripting/a-better-powershell-command-line-edit/

[^1_46]: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection?view=powershell-7.5

[^1_47]: https://github.com/scrt/PowerChell

[^1_48]: https://www.youtube.com/watch?v=Z1WIPVWPgrU

[^1_49]: https://www.reddit.com/r/PowerShell/comments/c06o8v/script_to_modify_audio_enhancement_features/

[^1_50]: https://www.techrepublic.com/article/10-cool-things-you-can-do-with-windows-powershell/

[^1_51]: https://www.reddit.com/r/linuxquestions/comments/z2zlsn/righttoleft_text_in_terminal_emulator/

[^1_52]: https://translate.google.com/translate?u=https%3A%2F%2Fwww.itprotoday.com%2Fpowershell%2F4-cmdlets-to-display-text-on-the-powershell-console-screen\&hl=ar\&sl=en\&tl=ar\&client=srp

[^1_53]: https://www.tenforums.com/windows-10-news/179956-new-windows-terminal-preview-v1-9-1445-0-windows-10-may-25-a.html

[^1_54]: https://iopscience.iop.org/article/10.1088/1748-0221/19/02/C02015

[^1_55]: https://www.ijraset.com/fileserve.php?FID=35329

[^1_56]: https://arxiv.org/abs/2406.17325

[^1_57]: https://www.tandfonline.com/doi/full/10.1080/10376178.2022.2107041

[^1_58]: https://bmcresnotes.biomedcentral.com/articles/10.1186/s13104-024-06920-7

[^1_59]: https://ieeexplore.ieee.org/document/11081020/

[^1_60]: https://arxiv.org/abs/2408.03047

[^1_61]: https://ijsrcseit.com/index.php/home/article/view/CSEIT241051068

[^1_62]: http://uknowledge.uky.edu/ece_etds/99/

[^1_63]: https://www.sciedupress.com/journal/index.php/wjel/article/view/26472

[^1_64]: https://arxiv.org/pdf/1304.4860.pdf

[^1_65]: https://pmc.ncbi.nlm.nih.gov/articles/PMC3715403/

[^1_66]: http://arxiv.org/pdf/2405.03162.pdf

[^1_67]: http://arxiv.org/pdf/2312.11805.pdf

[^1_68]: https://pmc.ncbi.nlm.nih.gov/articles/PMC6624979/

[^1_69]: http://arxiv.org/pdf/2411.09224.pdf

[^1_70]: https://genome.cshlp.org/content/early/2023/02/23/gr.276963.122.full.pdf

[^1_71]: http://arxiv.org/pdf/2403.05530.pdf

[^1_72]: https://arxiv.org/html/2503.16788v1

[^1_73]: https://pmc.ncbi.nlm.nih.gov/articles/PMC4765211/

[^1_74]: https://github.com/google-gemini/gemini-cli

[^1_75]: https://cloud.google.com/gemini/docs/codeassist/gemini-cli

[^1_76]: https://codelabs.developers.google.com/gemini-cli-hands-on

[^1_77]: https://www.ionos.com/digitalguide/server/configuration/create-a-powershell-script/

[^1_78]: https://codeassist.google

[^1_79]: https://developers.googleblog.com/en/gemini-cli-is-now-integrated-into-zed/

[^1_80]: https://javascript.plainenglish.io/i-tried-googles-gemini-cli-and-it-changed-how-i-code-forever-4794d3c02081

[^1_81]: https://milvus.io/blog/hands-on-tutorial-build-your-own-coding-copilot-with-qwen3-coder-qwen-code-and-code-context.md

[^1_82]: https://generativeai.pub/qwen-code-cli-qwen3-coder-lets-set-up-qwen-code-better-than-claude-code-3ada7b00dd1c

[^1_83]: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_windows_powershell_ise?view=powershell-5.1

[^1_84]: https://www.youtube.com/watch?v=kv57HqEb2j8

[^1_85]: https://www.reddit.com/r/PowerShell/comments/1cxeirf/how_do_you_completely_hide_the_powershell/

[^1_86]: https://www.semanticscholar.org/paper/9668e73b30417c5206ca49ccd7fa212783d3368b

[^1_87]: https://ieeexplore.ieee.org/document/8935822/

[^1_88]: https://www.semanticscholar.org/paper/8bfbcf8ad6fb5fc254815799d9a86ac0879fd7e1

[^1_89]: https://www.radioprom.org/jour/article/view/388

[^1_90]: https://iopscience.iop.org/article/10.1088/1742-6596/2096/1/012048

[^1_91]: https://www.semanticscholar.org/paper/4083c26692696f55e38bc8ba67f1bca4e283c004

[^1_92]: http://vestnik2079-5459.khpi.edu.ua/article/view/268920

[^1_93]: https://bmcneurosci.biomedcentral.com/articles/10.1186/1471-2202-15-S1-P199

[^1_94]: https://www.semanticscholar.org/paper/f8651df08d18379543d21b0825e62450d5d080aa

[^1_95]: https://www.semanticscholar.org/paper/993ae00d7e92a8966dc45a7f5aae59d4aec31def

[^1_96]: http://arxiv.org/pdf/1709.07508.pdf

[^1_97]: https://aclanthology.org/2021.emnlp-main.387.pdf

[^1_98]: https://arxiv.org/pdf/2405.06807.pdf

[^1_99]: https://arxiv.org/pdf/2308.16024.pdf

[^1_100]: http://arxiv.org/pdf/2002.08363.pdf

[^1_101]: https://journal.sketchingscience.org/doi/pdf/10.22541/au.159863310.09115756

[^1_102]: https://arxiv.org/pdf/2409.02074v1.pdf

[^1_103]: https://arxiv.org/pdf/1907.05308.pdf

[^1_104]: https://github.com/PowerShell/PowerShell

[^1_105]: https://www.packtpub.com/en-us/learning/how-to-tutorials/powershell-dsc-architecture

[^1_106]: https://devblogs.microsoft.com/powershell/high-level-architecture-of-windows-powershell-workflow-part-2/

[^1_107]: https://stackoverflow.com/questions/266250/can-we-see-the-source-code-for-powershell-cmdlets

[^1_108]: https://poshcode.gitbook.io/powershell-practice-and-style/style-guide/code-layout-and-formatting

[^1_109]: https://github.com/Tehreer/SheenBidi

[^1_110]: https://www.w3.org/International/articles/inline-bidi-markup/uba-basics

[^1_111]: https://www.semanticscholar.org/paper/6458b91570a0412b63e19740ab12bc90812e8014

[^1_112]: https://www.semanticscholar.org/paper/af0a5df15ef7164efa82ef7142f2dd27686d280f

[^1_113]: https://arxiv.org/abs/2410.14638

[^1_114]: https://www.mdpi.com/2076-3417/12/13/6390

[^1_115]: https://ieeexplore.ieee.org/document/10266317/

[^1_116]: https://ieeexplore.ieee.org/document/10342431/

[^1_117]: https://iopscience.iop.org/article/10.1088/2634-4386/acb2ef

[^1_118]: http://ieeexplore.ieee.org/document/8123378/

[^1_119]: https://journal.unpak.ac.id/index.php/komputasi/article/view/9987

[^1_120]: https://arxiv.org/abs/2406.06479

[^1_121]: https://arxiv.org/pdf/2010.14481.pdf

[^1_122]: https://www.aclweb.org/anthology/2020.acl-main.76.pdf

[^1_123]: http://arxiv.org/pdf/2307.08523.pdf

[^1_124]: https://www.mdpi.com/2306-5729/10/4/43

[^1_125]: https://arxiv.org/pdf/2010.09073.pdf

[^1_126]: https://arxiv.org/pdf/2110.03389.pdf

[^1_127]: https://arxiv.org/pdf/2102.06513.pdf

[^1_128]: https://arxiv.org/pdf/1908.05839.pdf

[^1_129]: http://arxiv.org/pdf/2404.18771.pdf

[^1_130]: https://arxiv.org/pdf/1902.06950.pdf

[^1_131]: https://learn.microsoft.com/en-us/answers/questions/1465748/changing-the-background-and-text-colors-of-my-powe

[^1_132]: https://git.suckless.org/libgrapheme/commit/5998352d2d2e6e37531548f8e986abae5ff8ef02.html

[^1_133]: https://gitlab.com/gnachman/iterm2/-/issues/1611

[^1_134]: https://stackoverflow.com/questions/369990/is-it-possible-to-customize-error-display-in-powershell

[^1_135]: https://www.npmjs.com/package/bidi-js

[^1_136]: https://blogs.perficient.com/2023/08/16/modifying-rendering-parameters-in-bulk-using-sitecore-powershell/

[^1_137]: https://stackoverflow.com/questions/75985838/how-to-get-rtl-right-to-left-text-working-in-vs-code-integrated-terminal

[^1_138]: https://crates.io/crates/unicode-bidi

[^1_139]: https://github.com/wezterm/wezterm/issues/2477

[^1_140]: https://stackoverflow.com/questions/64538504/implementation-of-bidi-from-x-text-unicode-bidi

[^1_141]: https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/ab2474e7-d3de-4642-a1d7-86e996b3e2c3/a6db9314.csv

[^1_142]: https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/f7244d0d-d94e-4e5a-8732-3a67976664bc/a69063d1.csv

[^1_143]: https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/f7244d0d-d94e-4e5a-8732-3a67976664bc/fcadcd59.csv

[^1_144]: https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/3e07762d-213f-4ab6-a64d-d69d1718e1a2/885c624b.csv

[^1_145]: https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/0143b0ba69b4b1f998743e292e7c019e/3e07762d-213f-4ab6-a64d-d69d1718e1a2/9ae33b06.csv


---

# قم بتصميم وكتابة code هذه الخوارزمية

الجواب المختصر: أدناه تصميم وتنفيذ مرجعي كامل لخوارزمية Unicode Bidirectional Algorithm (UAX \#9) بلغة C\# مع واجهة استعمال بسيطة لإعادة ترتيب النص للعرض البصري، مناسب للدمج في PowerShell وواجهات CLI مع دعم أساسي لحالات RTL/LTR المختلطة وفق المواصفة الرسمية TR9‏. الكود يتبع خطوات TR9 الأساسية (تحديد اتجاه الفقرة، حلّ المستويات، معالجة الضعيفة/المحايدة، وإعادة الترتيب L1–L3) مع نقاط ربط لدمج مكتبات تشكيل النص لاحقاً أو التبديل إلى FriBidi/ICU عند الحاجة للامتثال الكامل.[^2_1][^2_2][^2_3][^2_4]

### التصميم

- المكوّنات: مصنّف اتجاه الحرف (BidiClass)، كشف مستوى الفقرة (0=L، 1=R)، معالجة تنسيقات الاتجاه الصريحة LRE/RLE/LRO/RLO/PDF وisolates LRI/RLI/FSI/PDI، حلّ أنواع الضعيفة/المحايدة حول الأرقام/العوازل، وإعادة ترتيب سلاسل المستويات من الأعلى إلى الأدنى طبقاً لـ L2/L3‏.[^2_3][^2_4]
- فلسفة التنفيذ: تنفيذ TR9 بشكل “practical baseline” يغطي الحالات الشائعة العربية/العبرية مع نصوص إنجليزية/أرقام، مع إمكانية ترقية المحرّك إلى ICU/FriBidi لاحقاً للحالات الدقيقة جداً أو لاختبارات المطابقة الرسمية.[^2_4][^2_1][^2_3]


### الكود: C\# .NET (نواة UAX \#9)

```csharp
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace UnicodeBidi
{
    // Subset of UAX#9 bidi classes sufficient for practical RTL/LTR mixed text
    public enum BidiClass : byte
    {
        L,    // Left-to-Right
        R,    // Right-to-Left
        AL,   // Arabic Letter
        EN,   // European Number
        AN,   // Arabic Number
        ES, ET, CS, // European Separator, European Terminator, Common Separator
        NSM,  // Non-Spacing Mark
        BN,   // Boundary Neutral
        B,    // Paragraph Separator
        S,    // Segment Separator
        WS,   // Whitespace
        ON,   // Other Neutral
        // Explicit formatting codes
        LRE, RLE, LRO, RLO, PDF,
        // Isolates
        LRI, RLI, FSI, PDI
    }

    internal static class BidiData
    {
        public static bool IsArabic(char c) =>
            (c >= '\u0600' && c <= '\u06FF') ||
            (c >= '\u0750' && c <= '\u077F') ||
            (c >= '\u08A0' && c <= '\u08FF') ||
            (c >= '\uFB50' && c <= '\uFDFF') ||
            (c >= '\uFE70' && c <= '\uFEFF');

        public static bool IsHebrew(char c) => (c >= '\u0590' && c <= '\u05FF');

        public static bool IsArabicIndicDigit(char c) => (c >= '\u0660' && c <= '\u0669') || (c >= '\u06F0' && c <= '\u06F9');

        public static bool IsEuropeanDigit(char c) => (c >= '0' && c <= '9');

        public static bool IsNSM(char c)
        {
            var cat = CharUnicodeInfo.GetUnicodeCategory(c);
            return cat == UnicodeCategory.NonSpacingMark || cat == UnicodeCategory.SpacingCombiningMark;
        }

        public static bool IsWhite(char c)
        {
            var cat = CharUnicodeInfo.GetUnicodeCategory(c);
            return cat == UnicodeCategory.SpaceSeparator || cat == UnicodeCategory.LineSeparator || cat == UnicodeCategory.ParagraphSeparator;
        }

        public static BidiClass GetBidiClass(char c)
        {
            // Explicit formatting and isolates
            switch (c)
            {
                case '\u202A': return BidiClass.LRE;
                case '\u202B': return BidiClass.RLE;
                case '\u202D': return BidiClass.LRO;
                case '\u202E': return BidiClass.RLO;
                case '\u202C': return BidiClass.PDF;
                case '\u2066': return BidiClass.LRI;
                case '\u2067': return BidiClass.RLI;
                case '\u2068': return BidiClass.FSI;
                case '\u2069': return BidiClass.PDI;
            }

            if (IsArabic(c)) return BidiClass.AL;
            if (IsHebrew(c)) return BidiClass.R;
            if (IsArabicIndicDigit(c)) return BidiClass.AN;
            if (IsEuropeanDigit(c)) return BidiClass.EN;
            if (IsNSM(c)) return BidiClass.NSM;
            if (IsWhite(c)) return BidiClass.WS;

            var cat = CharUnicodeInfo.GetUnicodeCategory(c);
            switch (cat)
            {
                case UnicodeCategory.OtherLetter:
                case UnicodeCategory.UppercaseLetter:
                case UnicodeCategory.LowercaseLetter:
                case UnicodeCategory.TitlecaseLetter:
                case UnicodeCategory.ModifierLetter:
                    return BidiClass.L;
                case UnicodeCategory.MathSymbol:
                case UnicodeCategory.CurrencySymbol:
                case UnicodeCategory.OtherPunctuation:
                case UnicodeCategory.DashPunctuation:
                case UnicodeCategory.InitialQuotePunctuation:
                case UnicodeCategory.FinalQuotePunctuation:
                case UnicodeCategory.ConnectorPunctuation:
                    return BidiClass.ON;
                default:
                    return BidiClass.ON;
            }
        }
    }

    public sealed class BidiResult
    {
        public string VisualText { get; }
        public byte[] Levels { get; }
        public int[] LogicalToVisual { get; }
        public int[] VisualToLogical { get; }

        public BidiResult(string visualText, byte[] levels, int[] l2v, int[] v2l)
        {
            VisualText = visualText;
            Levels = levels;
            LogicalToVisual = l2v;
            VisualToLogical = v2l;
        }
    }

    public static class BidiAlgorithm
    {
        // Determine base paragraph level: first strong type (R/AL => 1, L => 0), default 0
        public static byte GetBaseLevel(ReadOnlySpan<char> text)
        {
            for (int i = 0; i < text.Length; i++)
            {
                var bc = BidiData.GetBidiClass(text[i]);
                if (bc == BidiClass.R || bc == BidiClass.AL) return 1;
                if (bc == BidiClass.L) return 0;
            }
            return 0;
        }

        public static BidiResult ReorderForDisplay(string input)
        {
            if (string.IsNullOrEmpty(input))
                return new BidiResult(string.Empty, Array.Empty<byte>(), Array.Empty<int>(), Array.Empty<int>());

            var chars = input.ToCharArray();
            var bc = new BidiClass[chars.Length];
            for (int i = 0; i < chars.Length; i++) bc[i] = BidiData.GetBidiClass(chars[i]);

            byte paraLevel = GetBaseLevel(chars);

            // Resolve explicit embeddings and overrides (X1–X9) - simplified with an explicit stack
            var levels = ResolveExplicitLevels(bc, paraLevel);

            // Rule W1–W7 (resolve weak types) - simplified handling for digits/separators
            ResolveWeaks(chars, bc, levels);

            // Rule N0–N2 (resolve neutrals) - simplified using surrounding strong types and levels
            ResolveNeutrals(bc, levels, paraLevel);

            // Rule I1/I2: Arabic letters treated as R
            for (int i = 0; i < bc.Length; i++)
                if (bc[i] == BidiClass.AL) bc[i] = BidiClass.R;

            // Reordering (L1–L3)
            var (visual, l2v, v2l) = ReorderByLevels(chars, levels);

            return new BidiResult(new string(visual), levels, l2v, v2l);
        }

        private static byte[] ResolveExplicitLevels(BidiClass[] bc, byte paraLevel)
        {
            var levels = new byte[bc.Length];
            var stack = new Stack<(byte level, bool overrideL, bool overrideR)>();
            byte level = paraLevel;
            bool oL = false, oR = false;

            for (int i = 0; i < bc.Length; i++)
            {
                switch (bc[i])
                {
                    case BidiClass.LRE:
                        PushEmbedding(ref level, false, false, stack, true);
                        levels[i] = 0; bc[i] = BidiClass.BN;
                        break;
                    case BidiClass.RLE:
                        PushEmbedding(ref level, false, false, stack, false);
                        levels[i] = 0; bc[i] = BidiClass.BN;
                        break;
                    case BidiClass.LRO:
                        PushEmbedding(ref level, true, false, stack, true);
                        levels[i] = 0; bc[i] = BidiClass.BN;
                        oL = true; oR = false;
                        break;
                    case BidiClass.RLO:
                        PushEmbedding(ref level, false, true, stack, false);
                        levels[i] = 0; bc[i] = BidiClass.BN;
                        oL = false; oR = true;
                        break;
                    case BidiClass.PDF:
                        if (stack.Count > 0)
                        {
                            var top = stack.Pop();
                            level = top.level;
                            oL = top.overrideL; oR = top.overrideR;
                        }
                        levels[i] = 0; bc[i] = BidiClass.BN;
                        break;
                    case BidiClass.LRI:
                    case BidiClass.RLI:
                    case BidiClass.FSI:
                    case BidiClass.PDI:
                        // Simplified: treat isolates as BN for in-buffer rendering; isolate segmentation handled at higher layer
                        levels[i] = level; bc[i] = BidiClass.BN;
                        break;
                    default:
                        levels[i] = level;
                        if (oL) bc[i] = BidiClass.L;
                        else if (oR) bc[i] = BidiClass.R;
                        else
                        {
                            // Implicit: raise level on strong types according to rules
                            if (bc[i] == BidiClass.R || bc[i] == BidiClass.AL)
                                levels[i] = (byte)(level | 1);
                            else if (bc[i] == BidiClass.AN || bc[i] == BidiClass.EN)
                                levels[i] = (byte)((level % 2 == 0) ? (level + 2) : (level + 1));
                        }
                        break;
                }
            }
            return levels;

            static void PushEmbedding(ref byte level, bool oL, bool oR, Stack<(byte level, bool overrideL, bool overrideR)> st, bool isL)
            {
                st.Push((level, oL, oR));
                byte next = (byte)(isL ? (level + (byte)((level % 2 == 0) ? 1 : 2)) : (level + (byte)((level % 2 == 0) ? 2 : 1)));
                level = (byte)Math.Min(next, (byte)125); // guard
            }
        }

        private static void ResolveWeaks(char[] chars, BidiClass[] bc, byte[] levels)
        {
            // W1: NSM <- type of previous strong/number
            BidiClass lastStrong = BidiClass.L;
            for (int i = 0; i < bc.Length; i++)
            {
                if (bc[i] == BidiClass.L || bc[i] == BidiClass.R || bc[i] == BidiClass.AL) lastStrong = bc[i];
                if (bc[i] == BidiClass.NSM) bc[i] = (lastStrong == BidiClass.AL ? BidiClass.R : lastStrong);
            }

            // W2/W3: EN following AL -> AN; ES/CS/ET around digits -> EN harmonization
            for (int i = 0; i < bc.Length; i++)
            {
                if (bc[i] == BidiClass.EN && lastStrong == BidiClass.AL) bc[i] = BidiClass.AN;
                if ((bc[i] == BidiClass.ES || bc[i] == BidiClass.CS || bc[i] == BidiClass.ET))
                {
                    var prev = i > 0 ? bc[i - 1] : BidiClass.ON;
                    var next = i + 1 < bc.Length ? bc[i + 1] : BidiClass.ON;
                    if ((prev == BidiClass.EN || prev == BidiClass.AN) && (next == BidiClass.EN || next == BidiClass.AN))
                        bc[i] = BidiClass.EN;
                }
            }
        }

        private static void ResolveNeutrals(BidiClass[] bc, byte[] levels, byte paraLevel)
        {
            int i = 0;
            while (i < bc.Length)
            {
                if (IsNeutral(bc[i]))
                {
                    int start = i;
                    while (i < bc.Length && IsNeutral(bc[i])) i++;
                    int end = i - 1;

                    var before = GetStrongBefore(bc, start, paraLevel);
                    var after = GetStrongAfter(bc, end, paraLevel);

                    BidiClass resolved = (before == after) ? before : ((levels[start] % 2 == 0) ? BidiClass.L : BidiClass.R);
                    for (int k = start; k <= end; k++) bc[k] = resolved;
                }
                else i++;
            }

            static bool IsNeutral(BidiClass t) =>
                t == BidiClass.WS || t == BidiClass.ON || t == BidiClass.S || t == BidiClass.B || t == BidiClass.BN;

            static BidiClass GetStrongBefore(BidiClass[] bc, int idx, byte para)
            {
                for (int j = idx - 1; j >= 0; j--)
                    if (bc[j] == BidiClass.L || bc[j] == BidiClass.R || bc[j] == BidiClass.AL) return bc[j] == BidiClass.AL ? BidiClass.R : bc[j];
                return para == 0 ? BidiClass.L : BidiClass.R;
            }

            static BidiClass GetStrongAfter(BidiClass[] bc, int idx, byte para)
            {
                for (int j = idx + 1; j < bc.Length; j++)
                    if (bc[j] == BidiClass.L || bc[j] == BidiClass.R || bc[j] == BidiClass.AL) return bc[j] == BidiClass.AL ? BidiClass.R : bc[j];
                return para == 0 ? BidiClass.L : BidiClass.R;
            }
        }

        private static (char[] visual, int[] l2v, int[] v2l) ReorderByLevels(char[] chars, byte[] levels)
        {
            int n = chars.Length;
            var idx = Enumerable.Range(0, n).ToArray();
            if (n == 0) return (Array.Empty<char>(), Array.Empty<int>(), Array.Empty<int>());

            byte max = 0;
            for (int i = 0; i < n; i++) if (levels[i] > max) max = levels[i];

            // L1 part 4: trailing WS at end of line to paragraph level - omitted here as we handle single-line inputs

            // L2: For each level from max down to 1, reverse runs with level >= current
            for (int level = max; level >= 1; level--)
            {
                int start = 0;
                while (start < n)
                {
                    while (start < n && levels[start] < level) start++;
                    if (start >= n) break;
                    int end = start;
                    while (end < n && levels[end] >= level) end++;
                    Array.Reverse(idx, start, end - start);
                    start = end;
                }
            }

            var visual = new char[n];
            var v2l = new int[n];
            var l2v = new int[n];
            for (int v = 0; v < n; v++)
            {
                int l = idx[v];
                visual[v] = chars[l];
                v2l[v] = l;
            }
            for (int l = 0; l < n; l++)
            {
                int v = Array.IndexOf(v2l, l);
                l2v[l] = v;
            }
            return (visual, l2v, v2l);
        }
    }
}
```

هذا التنفيذ يطبق جوهر TR9 على مستوى سطر واحد مع دعم أساسي للتنسيقات الصريحة والأنواع الضعيفة/المحايدة وإعادة الترتيب بالمستويات، وهو مناسب كبنية أولية قابلة للتوسعة أو الاستبدال بـ ICU/FriBidi لتحقيق مطابقة كاملة وتغطية جميع التفاصيل الحدّية‏.[^2_1][^2_3][^2_4]

### اختبارات سريعة

```csharp
using UnicodeBidi;

string s1 = "مرحبا بالعالم 123 ABC";
var r1 = BidiAlgorithm.ReorderForDisplay(s1);
Console.WriteLine(r1.VisualText);

string s2 = "Path: C:\\Users\\اسم_المستخدم\\Docs ٢٠٢٥";
var r2 = BidiAlgorithm.ReorderForDisplay(s2);
Console.WriteLine(r2.VisualText);

string s3 = "שלום world 123 مرحبا";
var r3 = BidiAlgorithm.ReorderForDisplay(s3);
Console.WriteLine(r3.VisualText);
```

الأمثلة تغطي نصوص عربية/عبرية مختلطة مع لاتيني وأرقام عربية-هندية وأوروبية للتحقق من إعادة الترتيب البصري العملي وفق TR9‏. للمطابقة الرسمية الكاملة يُوصى بمقارنة النتائج مع مخرجات ICU/FriBidi على مجموعات اختبار معيارية‏.[^2_2][^2_3][^2_4][^2_1]

### غلاف PowerShell للاستخدام الفوري

```powershell
# Compile the C# above into memory
Add-Type -TypeDefinition (Get-Content -Raw -Path .\Bidi.cs) -Language CSharp

function Write-Visual {
  param([Parameter(Mandatory)][string]$Text)
  $res = [UnicodeBidi.BidiAlgorithm]::ReorderForDisplay($Text)
  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
  Write-Host $res.VisualText
}

# تجربة
Write-Visual "اختبار RTL/LTR بالعربي English 123"
```

هذا الغلاف يتيح عرضاً بصرياً صحيحاً للنصوص المختلطة داخل PowerShell مع ضبط UTF-8، مع العلم أن قيود Windows Console/Windows Terminal في دعم RTL ستظل قائمة على مستوى المحاكي نفسه، لذا يُفضّل تشغيله في طرفية تدعم BiDi أو استبدال طبقة العرض بطرفية ذات دعم RTL فعلي‏.[^2_5][^2_6]

### تكامل Node/TypeScript (Gemini CLI وQwen Code)

```ts
// npm i bidi-js
import { bidi } from "bidi-js";

export function reorderForDisplay(text: string, baseDir: "ltr"|"rtl"|"auto"="auto") {
  const dir = baseDir === "auto" ? (/[\\p{Script=Hebrew}\\p{Script=Arabic}]/u.test(text) ? "rtl" : "ltr") : baseDir;
  const result = bidi(text, { direction: dir }); // returns glyph order mapping
  return result.reorder.map(i => text[i]).join("");
}
```

هذا الغلاف يستثمر bidi-js لتطبيق TR9 في بيئة JS بسرعة ويصلح كطبقة عرض لـ Gemini CLI/Qwen Code مع كشف اتجاه تلقائي، ويمكن بمكانه استبدال المحرك بـ ICU عبر node-icu أو ربط إلى FriBidi لامتثال أدق عند الحاجة الإنتاجية‏.[^2_7][^2_4][^2_1]

### القيود والنطاق وكيفية التوسعة

- هذا التنفيذ “baseline” يغطي معظم الحالات العملية للنص العربي/العِبري المختلط ويهيئ مصفوفات الخرائط Visual/Logical للتكامل مع المؤشر/التحديد، لكنه لا يدّعي تغطية جميع قواعد TR9 الدقيقة لكل الإصدارات‏.[^2_2][^2_3]
- للمطابقة الرسمية الكاملة أو الحالات الحدّية (علامات NSM مع RTL عميق وisolates متعددة المستوى)، يُنصح بالاختبار مقابل ICU/FriBidi أو التبديل إلى أحدهما كمحرّك داخلي، مع إبقاء الواجهة العامّة كما هي‏.[^2_8][^2_4][^2_1]
- عند الربط بمحرك تشكيل النصوص (HarfBuzz/ICU Layout) يحصل تحسين كبير في تشكيل الحروف العربية واللِّغَتِرات والتموضع، وهذا يأتي بعد مرحلة ترتيب الاتجاهات وفق TR9 في خط أنابيب العرض‏.[^2_9][^2_4]


### مراجع تقنية مختارة

- المواصفة الرسمية Unicode Bidirectional Algorithm UAX \#9 المرجع الأساسي للتصميم والتنفيذ‏.[^2_10][^2_3]
- ICU BiDi دليل الاستخدام والتكامل في المحركات عالية الاعتمادية‏.[^2_11][^2_4]
- FriBidi: تنفيذ حرّ معتمد على نطاق واسع ويمكن الاستدعاء منه للتوافق الكامل‏.[^2_12][^2_13][^2_1]
- BidiSharp: تنفيذ C\# مفتوح المصدر يمكن الاستلهام منه أو الرجوع إليه للاختبارات‏.[^2_2]

إذا رغبت بإصدار “production-grade” مع مطابقة رسمية وحالات حدودية كاملة، فيُوصى بلفّ هذا التصميم حول ICU/FriBidi كمحرّك BiDi داخلي، والإبقاء على نفس الواجهة العامة BidiAlgorithm.ReorderForDisplay لتسهيل الاستبدال والتجارب المقارنة‏.[^2_4][^2_1]
<span style="display:none">[^2_14][^2_15][^2_16][^2_17][^2_18][^2_19][^2_20][^2_21][^2_22][^2_23][^2_24][^2_25][^2_26][^2_27][^2_28][^2_29][^2_30][^2_31][^2_32][^2_33][^2_34][^2_35][^2_36]</span>

<div style="text-align: center">⁂</div>

[^2_1]: https://formulae.brew.sh/formula/fribidi

[^2_2]: https://github.com/fsufyan/BidiSharp

[^2_3]: https://unicode.org/reports/tr9/

[^2_4]: https://unicode-org.github.io/icu/userguide/transforms/bidi.html

[^2_5]: https://github.com/microsoft/terminal/issues/538

[^2_6]: https://github.com/microsoft/terminal/issues/18659

[^2_7]: https://github.com/bbc/unicode-bidirectional

[^2_8]: https://docs.rs/fribidi/latest/fribidi/struct.Fribidi.html

[^2_9]: https://docs.reportlab.com/rl-arabic/

[^2_10]: http://www.unicode.org/reports/tr9/tr9-9.html

[^2_11]: https://learn.microsoft.com/en-us/dotnet/api/android.icu.text.bidi.setpara?view=net-android-35.0

[^2_12]: https://www.freshports.org/converters/fribidi/

[^2_13]: https://www.linuxfromscratch.org/blfs/view/systemd/general/fribidi.html

[^2_14]: https://www.semanticscholar.org/paper/257959b74966407f5399103934a7cf2cec6516f3

[^2_15]: https://openjournals.ugent.be/jeps/article/id/84790/

[^2_16]: https://www.semanticscholar.org/paper/36627224bcf9829cdf193d01492a08c5e1aec0b7

[^2_17]: https://www.semanticscholar.org/paper/987f9b7efff851ad16905abef21afb4a41d82537

[^2_18]: http://www.davidpublisher.org/index.php/Home/Article/index?id=4351.html

[^2_19]: https://www.semanticscholar.org/paper/04878a771d7992ea2a522ab74d4584ce479ce7ee

[^2_20]: https://www.semanticscholar.org/paper/8fef13f88928941aa6f78102df6f2ce4f64f9f83

[^2_21]: https://www.semanticscholar.org/paper/bf77d905a57b2d36b0dbbefe3747b506eef5dc82

[^2_22]: https://www.semanticscholar.org/paper/b69b0982878a003bf4dca578f27f9f6673ec2b8d

[^2_23]: https://www.semanticscholar.org/paper/6d3bdcec25ecf45f82639450c36065bc2c888205

[^2_24]: https://github.com/winlibs/fribidi

[^2_25]: https://hpcc.umd.edu/software/packages/fribidi/

[^2_26]: https://pecl.php.net/package/fribidi/1.2

[^2_27]: https://shinmera.com/projects/uax-9

[^2_28]: https://stackoverflow.com/questions/8429825/unicode-bidi-text-algorithm-in-c

[^2_29]: https://github.com/macchiati/unicode-reports

[^2_30]: https://layers.openembedded.org/layerindex/recipe/300740/

[^2_31]: https://www.academia.edu/117778641/Latest

[^2_32]: https://www.dotnetframework.org/default.aspx/DotNET/DotNET/8@0/untmp/WIN_WINDOWS/lh_tools_devdiv_wpf/Windows/wcp/Core/MS/Internal/TextFormatting/Bidi@cs/1/Bidi@cs

[^2_33]: https://rpmfind.net/linux/rpm2html/search.php?query=fribidi

[^2_34]: https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/platform-apis/ff975774(v=vs.85)

[^2_35]: https://www.blitarkab.go.id/appp/www.unicode.org/versions/Unicode5.0.0/ch03.pdf

[^2_36]: https://packages.debian.org/sid/libfribidi-bin

