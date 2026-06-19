/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { 
  INITIAL_CASES, 
  INITIAL_HEARINGS, 
  INITIAL_CONSULTATIONS, 
  INITIAL_LIBRARY, 
  DOCUMENT_TEMPLATES 
} from "./src/data.js";
import { Case, Hearing, Consultation, LibraryArticle, DraftDocument, Message } from "./src/types.js";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// In-Memory Databases to provide premium SaaS operational fidelity
let dbCases: Case[] = [...INITIAL_CASES];
let dbHearings: Hearing[] = [...INITIAL_HEARINGS];
let dbConsultations: Consultation[] = [...INITIAL_CONSULTATIONS];
let dbLibrary: LibraryArticle[] = [...INITIAL_LIBRARY];
let dbDrafts: DraftDocument[] = [
  {
    id: "draft-001",
    title: "مسودة اتفاقية عدم إفصاح متبادلة",
    category: "قانون تجاري",
    content: `عقد اتفاق عدم إفصاح متبادل وحماية سرية البيانات

إنه في يوم الخميس الموافق 18 يونيو 2026، تم الاتفاق بين كل من:
الطرف الأول: شركة شمس المتطورة للتكنولوجيا، ومقرها الرئيسي في القرية الذكية بالجيزة، ويمثلها قانوناً المهندس نبيل جلال.
الطرف الثاني: الأستاذ طارق زياد الشافعي، المقيم برقم 24 شارع الأهرام بمصر الجديدة.

تمهيد:
يرغب الطرفان في الدخول بمفاوضات ومناقشات فنية وتقنية بهدف بحث سبل التأسيس المشترك لمنصة رقمية "روافد الدلتا". ونظراً لأن هذه المناقشات ستتضمن الكشف عن معلومات سرية هامة تشمل معلومات برمجية ومخططات عمل وتفاصيل عملاء، فقد اتفق الطرفان على الآتي:

المادة الأولى: التعريف بالمعلومات السرية
تعتبر معلومات سرية كل المستندات، والبيانات والتعليمات والبرمجيات وقواعد البيانات والتصميمات التي يقدمها أي طرف للآخر، سواء شفهياً أو كتابياً...

المادة الثانية: التزامات المحافظة على السرية
يلتزم الطرف المتلقي باستخدام المعلومات السرية فقط للغرض المحدد في التمهيد، وعدم كشفها أو نقلها أو إفشائها لأي طرف ثالث أياً كان...

المادة الثالثة: مدة العقد والتعويض
يسري هذا الاتفاق من تاريخ توقيعه ويبقى ملزماً للأطراف لمدة ثلاث سنوات من تاريخ إنهاء المفاوضات. وفي حال إخلال أي من الأطراف بهذا الالتزام، يلتزم بدفع تعويض اتفاقي غير خاضع لرقابة القضاء وقدره 150,000 جنيه مصري...`,
    date: "2026-06-18",
    clientName: "طارق زياد الشافعي",
    status: "finalized"
  }
];

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API Initialized successfully via @google/genai SDK.");
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
  }
} else {
  console.log("Using Mock AI engine. To enable real AI, add GEMINI_API_KEY in Secrets panel.");
}

// ---------------------- API ROUTES ----------------------

// System Health Checking API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: ai ? "active-gemini" : "offline-mock" });
});

// 1. CASES MANAGEMENT APIS
app.get("/api/cases", (req, res) => {
  res.json(dbCases);
});

app.post("/api/cases", (req, res) => {
  const existingIndex = req.body.id ? dbCases.findIndex(c => c.id === req.body.id) : -1;
  
  if (existingIndex !== -1) {
    const existingCase = dbCases[existingIndex];
    const updatedCase: Case = {
      ...existingCase,
      title: req.body.title !== undefined ? req.body.title : existingCase.title,
      clientName: req.body.clientName !== undefined ? req.body.clientName : existingCase.clientName,
      court: req.body.court !== undefined ? req.body.court : existingCase.court,
      number: req.body.number !== undefined ? req.body.number : existingCase.number,
      stage: req.body.stage !== undefined ? req.body.stage : existingCase.stage,
      nextHearingDate: req.body.nextHearingDate !== undefined ? req.body.nextHearingDate : existingCase.nextHearingDate,
      description: req.body.description !== undefined ? req.body.description : existingCase.description,
      status: req.body.status !== undefined ? req.body.status : existingCase.status,
      type: req.body.type !== undefined ? req.body.type : existingCase.type,
      lawyerName: req.body.lawyerName !== undefined ? req.body.lawyerName : existingCase.lawyerName,
      expenses: req.body.expenses !== undefined ? Number(req.body.expenses) : existingCase.expenses,
      fees: req.body.fees !== undefined ? Number(req.body.fees) : existingCase.fees
    };
    dbCases[existingIndex] = updatedCase;
    res.json(updatedCase);
  } else {
    const newCase: Case = {
      id: req.body.id || `case-${Date.now()}`,
      title: req.body.title || "قضية جديدة غير مسماة",
      clientName: req.body.clientName || "غير محدد",
      court: req.body.court || "المحكمة المختصة",
      number: req.body.number || "قيد الفرع",
      stage: req.body.stage || "ابتدائية",
      nextHearingDate: req.body.nextHearingDate || "",
      description: req.body.description || "",
      status: req.body.status || "active",
      type: req.body.type || "عام",
      lawyerName: req.body.lawyerName || "المستشار العام",
      expenses: Number(req.body.expenses) || 0,
      fees: Number(req.body.fees) || 0
    };
    dbCases.push(newCase);
    res.json(newCase);
  }
});

app.delete("/api/cases/:id", (req, res) => {
  const { id } = req.params;
  const index = dbCases.findIndex(c => c.id === id);
  if (index !== -1) {
    dbCases.splice(index, 1);
    res.json({ success: true, id });
  } else {
    res.status(404).json({ error: "Case not found" });
  }
});

// 2. HEARINGS APIS
app.get("/api/hearings", (req, res) => {
  res.json(dbHearings);
});

app.post("/api/hearings", (req, res) => {
  const newHearing: Hearing = {
    id: req.body.id || `hear-${Date.now()}`,
    caseId: req.body.caseId || "",
    caseTitle: req.body.caseTitle || "غير محدد",
    date: req.body.date || "",
    courtRoom: req.body.courtRoom || "",
    purpose: req.body.purpose || "",
    status: req.body.status || "upcoming"
  };
  
  const index = dbHearings.findIndex(h => h.id === newHearing.id);
  if (index !== -1) {
    dbHearings[index] = newHearing;
    res.json(dbHearings[index]);
  } else {
    dbHearings.push(newHearing);
    res.json(newHearing);
  }
});

// 3. BOOKINGS (CONSULTATIONS) APIS
app.get("/api/bookings", (req, res) => {
  res.json(dbConsultations);
});

app.post("/api/bookings", (req, res) => {
  const newBooking: Consultation = {
    id: req.body.id || `cons-${Date.now()}`,
    clientName: req.body.clientName || "عميل غير مسمى",
    clientPhone: req.body.clientPhone || "",
    type: req.body.type || "مدني",
    date: req.body.date || "",
    time: req.body.time || "",
    channel: req.body.channel || "video",
    status: req.body.status || "pending",
    notes: req.body.notes || ""
  };
  
  const index = dbConsultations.findIndex(b => b.id === newBooking.id);
  if (index !== -1) {
    dbConsultations[index] = newBooking;
    res.json(dbConsultations[index]);
  } else {
    dbConsultations.push(newBooking);
    res.json(newBooking);
  }
});

// 4. LEGAL LIBRARY APIS
app.get("/api/library", (req, res) => {
  const { cat, q } = req.query;
  let results = [...dbLibrary];
  
  if (cat && cat !== "الكل") {
    results = results.filter(item => item.category === cat);
  }
  
  if (q) {
    const queryStr = String(q).toLowerCase();
    results = results.filter(item => 
      item.title.toLowerCase().includes(queryStr) || 
      item.summary.toLowerCase().includes(queryStr) ||
      item.fullText.toLowerCase().includes(queryStr) ||
      item.tags.some(t => t.toLowerCase().includes(queryStr))
    );
  }
  
  res.json(results);
});

app.post("/api/library", (req, res) => {
  const article: LibraryArticle = {
    id: `lib-${Date.now()}`,
    title: req.body.title || "مرجع قانوني جديد",
    category: req.body.category || "قانون مدني",
    codeNumber: req.body.codeNumber || "",
    year: req.body.year || "2026",
    summary: req.body.summary || "",
    fullText: req.body.fullText || "",
    tags: Array.isArray(req.body.tags) ? req.body.tags : []
  };
  dbLibrary.push(article);
  res.json(article);
});

// 5. DOCUMENT GENERATOR & SAVING APIS
app.get("/api/drafts", (req, res) => {
  res.json(dbDrafts);
});

app.post("/api/drafts/save", (req, res) => {
  const draft: DraftDocument = {
    id: req.body.id || `draft-${Date.now()}`,
    title: req.body.title || "وثيقة غير مسماة",
    category: req.body.category || "مدني",
    content: req.body.content || "",
    date: req.body.date || new Date().toISOString().split("T")[0],
    clientName: req.body.clientName || "عميل عام",
    status: req.body.status || "draft"
  };
  
  const index = dbDrafts.findIndex(d => d.id === draft.id);
  if (index !== -1) {
    dbDrafts[index] = draft;
    res.json(dbDrafts[index]);
  } else {
    dbDrafts.push(draft);
    res.json(draft);
  }
});

// 6. GEMINI ASSISTANT API
app.post("/api/ai/assistant", async (req, res) => {
  const { messages, userQuery } = req.body;
  
  const systemInstruction = `أنت مستشار هويتك القانونية هي "مستشار روافد الذكي" التابع لمنصة "روافد" القانونية الرقمية الرائدة في مصر والوطن العربي.
مهمتك هي الإجابة عن التساؤلات القانونية بدقة واحترافية متناهية بالاعتماد على التشريعات والقوانين واللوائح في جمهورية مصر العربية (قانون مدني، قانون جنائي، قانون العمل، أحوال شخصية، تجاري، شركات، وتحكيم).
كن ودوداً، مهنياً وموثوقاً لدرجة فائقة. صغ إجابتك وصاياك القانونية بلغة عربية فصحى قانونية رصينة ومبسطة في ذات الوقت، ونظم إجابتك في نقاط واضحة ومُرقمة وبثقة كاملة. واقترح دوماً الخطوات الإجرائية الرسمية المطلوبة في المحاكم المصرية أو الجهات الحكومية مثل الشهر العقاري، الهيئة العامة للاستثمار، مصلحة الضرائب، إلخ.
ملاحظة: نوّه دائماً في نهاية الإجابة بصورة طفيفة وأنيقة للغاية أن هذه الاستشارة التفاعلية تقدم لأغراض التيسير المعرفي الرقمي الفوري طبقاً للأنظمة واللوائح السارية بالتنسيق مع مستشاري روافد.`;

  // Build current dialogue state
  const lastUserText = userQuery || (messages && messages.length > 0 ? messages[messages.length - 1].text : "");
  
  if (ai) {
    try {
      // Build conversational history context if available
      const historyContext = messages && messages.length > 1 
        ? messages.slice(0, -1).map((m: any) => `${m.sender === "user" ? "السائل:" : "المستشار الذكي (روافد):"} ${m.text}`).join("\n")
        : "";
        
      const fullPrompt = historyContext 
        ? `سياق المحادثة السابقة:\n${historyContext}\n\nسؤال المستخدم الحالي للاستشارة:\n${lastUserText}`
        : lastUserText;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: fullPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.3,
        }
      });

      const responseText = response.text || "عذراً، لم أتمكن من استخراج المساعدة القانونية بدقة. يرجى تجربة صياغة تساؤلك مجدداً.";
      return res.json({ text: responseText, mode: "api" });
    } catch (err: any) {
      console.error("Gemini Assistant error:", err);
      // Fallback on API failure to secure user interface seamless continuity
    }
  }

  // 100% compliant premium mock legal consultation fallback when API key is missing
  // Evaluates some key legal tokens to supply realistic answers
  const queryLower = lastUserText.toLowerCase();
  let mockReply = "";
  
  if (queryLower.includes("إيجار") || queryLower.includes("طرد") || queryLower.includes("مستأجر")) {
    mockReply = `أهلاً بك في منصة روافد القانونية الرقمية. بخصوص استفسارك حول **عقود الإيجار وإجراءات الفسخ والطرد** في مصر وبموجب أحكام القانون رقم 4 لسنة 1996:

1. **القوة الملزمة للتعاقد:** طبقاً للمادة 147 من القانون المدني، "العقد شريعة المتعاقدين"، فلا يجوز نقضه مالم ينص الاتفاق أو القانون على خلاف ذلك.
2. **شروط الفسخ لعدم السداد:** يتوجب إنذار المستأجر رسمياً على يد محضر بسداد الأجرة المتأخرة خلال 15 يوماً من تاريخ التكليف بالوفاء.
3. **الدعوى القضائية:** إذا لم يسدد، تُرفع دعوى "طرد لتأخر السداد وفسخ العقد" أمام المحكمة المدنية الجزئية أو الابتدائية حسب الاختصاص القيمي للعين والاتفاق.
4. **المستندات المطلوبة:** أصل عقد الإيجار المقيد، أصل الإنذار الموجه، وشهادة رسمية من الضرائب العقارية أو إفادة بنكية للمبالغ المترصدة.

*هذا الرد صادر بمحاكاة ذكية رقمية طبقاً للأنظمة القانونية المصرية، ولأحكام أفضل تفضل بحجز موعد استشارة رسمية مع مستشارينا الأجلاء عبر بوابتك الآن.*`;
  } else if (queryLower.includes("فصل") || queryLower.includes("عمل") || queryLower.includes("استقالة") || queryLower.includes("طرد من العمل")) {
    mockReply = `مرحباً بك في منصة روافد. بالنسبة للاستفسار حول **قانون العمل المصري وتحديد ضوابط الفصل ومستحقات العامل** طبقاً للقانون رقم 12 لسنة 2003:

1. **حظر الفصل التعسفي:** المادة 69 من قانون العمل تحصر الحالات الجسيمة التي يجوز فيها الفصل دون مكافأة (مثل انتحال شخصية، تقديم شهادات مزورة، التغيب أكثر من 20 يوماً متقطعة أو 10 متتالية دون عذر).
2. **التعويض عن الفصل الغير مشروع:** إذا تم الفصل دون إثبات خطأ جسيم أمام لجنة المحكمة العمالية، يستحق العامل تعويضاً لا يقل عن أجر شهرين عن كل سنة من سنوات الخدمة.
3. **مكتب العمل:** يجب تقديم شكوى في مكتب العمل المختص خلال 45 يوماً من تاريخ النزاع، وإذا تعذرت الصداقة تحال الشكوى للمحكمة العمالية خلال 45 يوماً تالية.

*روافد تقدم لك كافة نماذج صياغة إنذارات وعقود العمل المعتمدة بالكامل.*`;
  } else if (queryLower.includes("تأسيس") || queryLower.includes("شركة") || queryLower.includes("سجل تجاري") || queryLower.includes("هيئة الاستثمار")) {
    mockReply = `أهلاً بك. بخصوص **إجراءات تأسيس الشركات وتعديل الهياكل القانونية** للشركات في مصر بموجب قانون الاستثمار ورقم 159 لسنة 1981:

1. **تحديد الكيان القانوني:** الخيارات الأكثر شيوعاً للمستثمرين والشركات الناشئة هي (ش.م.م - شركة مساهمة مصرية) وتتطلب 3 مساهمين على الأقل، أو (ش.ذ.م.م - شركة ذات مسؤولية محدودة) بدون حد أدنى لرأس المال وتكفي لشريكين فأكثر.
2. **التأسيس عبر الهيئة العامة للاستثمار (GAFI):** يتم تقديم ملف التأسيس كاملاً متضمناً اسم الشركة، موضوع النشاط، هيكل الحصص، وأعضاء مجلس الإدارة والمديرين المعتمدين وتوكيلات الحضور.
3. **الخطوات الزمنية:** تستغرق دورة التأسيس الرقمية عبر بوابة هيئة الاستثمار ما بين 48 إلى 72 ساعة لاستخراج السجل التجاري والبطاقة الضريبية وتوثيق العقود وتسكين الأجانب عند التوفر.

*منصة روافد تتيح لك إعداد طلب تأسيس متكامل وإنابة أحد فقهائنا القانونيين لإتمام الإجراء نيابة عنك بالسرعة القصوى.*`;
  } else {
    mockReply = `مرحباً بك في منصة **روافد (Rawafed)** لخدمات المحاماة والذكاء الاصطناعي القانونية بجمهورية مصر العربية.

بصفتي **المستشار القانوني الذكي لروافد**، يسعدني الإجابة عن كافة تساؤلاتك في شتى مجالات القانون المصري (مدني، جنائي، تجاري، عمل، أحوال شخصية، ضرائب، وجلسات ومحاكم).

يمكنني مساعدتك في:
- تفصيل مواد القانون المدني المصري والمسئولية العقدية والتقصيرية.
- إجراءات مراجعة عقود الإيجار أو المبيعات أو تأسيس الشركات.
- توضيح مبادئ محكمة النقض المصرية العريقة.
- اقتراح استراتيجيات الدفاع والتقاضي.

*اكتب سؤالك بالتفصيل، وسأقوم في الحال بتقديمه مع توصيات رسمية متكاملة.*`;
  }

  res.json({ text: mockReply, mode: "mock" });
});

// 7. ARABIC DOCUMENT GENERATOR API
app.post("/api/ai/draft-doc", async (req, res) => {
  const { templateId, fields, customInstructions } = req.body;
  
  // Find template representation
  const template = DOCUMENT_TEMPLATES.find(t => t.id === templateId);
  const templateTitle = template ? template.name : "مذكرة أو عقد قانوني تفصيلي";
  
  const systemInstructionDraft = `أنت خبير صياغة العقود والوثائق القانونية باللغة العربية الفصحى الفائقة ورائد في الشأن القانوني المصري.
مهمتك صياغة نموذج عقد أو وثيقة قانونية متكاملة ومحكمة البنود، مخصصة طبقاً لاسم الطرفين والبيانات والمعطيات المدخلة وبناءً على مدخلات المستخدم.
يجب أن تشمل الصياغة: ديباجة العقد، موضوع العقد، التزامات الأطراف، الشروط المالية والجزائية، بند تسوية النزاعات وفق رغبتهم، القانون الواجب التطبيق (القانون المصري)، والنسخ والتوقيعات الرسمية.
اكتب العقد بلغة كلاسيكية رصينة للغاية (تليق بـ محكمة النقض والشهر العقاري)، مستخدماً لغة المشرّع المصري البليغة وقسمه إلى مواد وبنود (المادة الأولى، المادة الثانية، إلخ) مع تنسيق علامي رائع ومساحات واضحة للملء.`;

  // Format arguments into a pristine prompt
  const fieldsFormatted = Object.entries(fields || {})
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");
    
  const userPrompt = `الرجاء صياغة العقد التالي بشكل كامل واحترافي:
عنوان العقد المرجو: ${templateTitle}

البيانات والمتغيرات المعطاة:
${fieldsFormatted}

تعليمات صياغة إضافية مخصصة للنزاعات أو الشروط الخاصة:
${customInstructions || "لا توجد شروط خاصة، قم بصياغة البنود المعتادة الأكثر حماية للحقوق والملكية الفكرية وصحة التنفيذ."}

صغ الوثيقة بالكامل واجعلها جاهزة للطباعة والنسخ والتحرير.`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemInstructionDraft,
          temperature: 0.2,
        }
      });
      
      const draftedText = response.text || "فشلت صياغة العقد. يرجى مراجعة البيانات المدخلة وتجربتها مرة أخرى.";
      return res.json({ content: draftedText, mode: "api" });
    } catch (err: any) {
      console.error("Gemini Doc Generator Error:", err);
    }
  }

  // High-fidelity fallback contract template builder for mock mode when Gemini key is offline
  // Beautifully constructs static customized versions of Arabic agreements
  let fallbackDoc = "";
  const companyName = fields.employer || fields.disclosing || "شركة روافد للشركاء";
  const secondParty = fields.employee || fields.receiving || fields.lessee || "الطرف الثاني المتعاقد";
  const amount = fields.salary || fields.rentValue || "الرقم المالي المذكور بالاتفاق";
  const details = fields.jobTitle || fields.propertyAddress || fields.purpose || "موضوع النشاط المتفق عليه";

  if (templateId === 'temp-rental') {
    fallbackDoc = `عقد إيجار تجاري / سكني مشمول بالقانون رقم 4 لسنة 1996 خاضع لأحكام القانون المدني

إنه في يوم الموافق \`2026\` تحرر هذا العقد بمدينة القاهرة بين كل من:
أولاً: السيد/ ${fields.lessor || "المالك المؤجر"}، المقيم ومحله المختار مكتب المحاماة لمنصة روافد، (ويشار إليه في هذا العقد بـ **الطرف الأول - المؤجر**).
ثانياً: السيد/ ${fields.lessee || "المستأجر المتعاقد"}، المقيم بموجب بطاقة الرقم القومي المدونة، (ويشار إليه في هذا العقد بـ **الطرف الثاني - المستأجر**).

أقر الطرفان بأهليتهما القانونية الكاملة وتصرفاتهما المدنية واتفقا على ما يلي:

المادة الأولى: العين المؤجرة
بموجب هذا العقد قد أجر الطرف الأول للطرف الثاني ما هو: "${details}" بغرض استعمالها في الأغراض المتفق عليها فقط.

المادة الثانية: مدة عقد الإيجار
تبدأ مدة الإيجار في هذا العقد من تاريخ توقيعه وتستمر لمدة لمجموعها ${fields.duration || "ثلاث"} سنوات ميلادية كاملة، وتنتهي بقوة القانون والمدد بلا حاجة لإنذار أو تنبيه مسبق.

المادة الثالثة: القيمة الإيجارية
اتفق الطرفان على أن تكون الأجرة الشهرية المقررة لقاء المنفعة هي مبلغ وقدره **${amount} جنيه مصري**، تسدد في الأسبوع الأول من كل شهر ميلادي بموجب إيصالات سداد موقعة من المؤجر أو تحويل بنكي رسمي موثق.

المادة الرابعة: التأمين المدفوع
سدد الطرف الثاني للطرف الأول عند مجلس العقد مبلغ تأمين نقدي وقدره **${fields.deposit || "مبلغ التأمين"} جنيه مصري** يسترد بالكامل عند انتهاء هذا الإيجار وتسليم العين بحالة ممتازة وخالية من الإشغالات وسداد كافة فواتير الكهرباء والمياه والغاز والخدمات والاضرار المحتملة.

المادة الخامسة: الاختصاص القضائي وتطبيق القانون المصري
تخضع كافة بنود وتفسيرات هذا العقد لأحكام القانون المدني المصري رقم 131 لسنة 1948 وتعديلاته وبأحكام القانون رقم 4 لسنة 1996 بشأن إيجار الأماكن. وتختص المحكمة المدنية التابع لها العقار بنظر أي نزاع لا قدر الله.

توقيع الطرف الأول (المؤجر): ........................................
توقيع الطرف الثاني (المستأجر): ........................................`;
  } else if (templateId === 'temp-employment') {
    fallbackDoc = `عقد عمل محدد المدة ومقنن طبقاً لنصوص قانون العمل المصري رقم 12 لسنة 2003

بناءً على التراضي والقبول، إنه في يوم الخميس الموافق 18 يونيو 2026 تم صياغة هذا الاتفاق بين كل من:
أولاً: شركة/ ${companyName}، الكائنة بجمهورية مصر العربية، ويمثلها قانوناً بموجب السجل التجاري الأستاذ/ أحمد جلال، (وتدعى في هذا العقد بـ **الطرف الأول - صاحب العمل**).
ثانياً: السيد/ ${secondParty}، الحامل للجنسية المصرية وبطاقة رقم قومي معتمدة، (ويدعى في هذا العقد بـ **الطرف الثاني - المسمى بالموظف**).

تمهيد:
حيث أن الطرف الأول يمارس نشاط البرمجيات والاستشارات، ويتطلب جهاراً كفاءة مهنية لمباشرة الأعمال، وحيث أبدى الطرف الثاني رغبته ومؤهلاته للعمل تحت إدارة وإشراف الطرف الأول، فقد تم الاتفاق على التالي:

المادة الأولى: طبيعة الوظيفة والواجبات
وافق الطرف الثاني على التعيين والعمل لدى الطرف الأول بمرتبة: **${details}**، ويلتزم بأداء كافة الواجبات والمهمات والمسؤوليات التي تتطلبها وظيفته وبما تمليه عليه مصلحة العمل ومدرائه وتوجيهات لائحة الجزاءات والعمل الداخلية للشركة.

المادة الثانية: مدة سريان التعاقد
يعتبر هذا العقد عقداً محدداً بمدة وقدرها ${fields.startDate || "سنة واحدة"} تبدأ من تاريخ توقيع ومباشرة العمل الفعلي، ولا يعد فصلاً أو انتهاءً إلا بوفاء شروط إنهاء الخدمة المنصوص عليها في المادة 69 من قانون العمل رقم 12 لسنة 2003.

المادة الثالثة: الراتب والبدلات السنوية
يمنح الطرف الأول للطرف الثاني راتباً أساسياً إجمالياً وقدره **${amount}** يسدد دورياً في نهاية كل شهر ميلادي وبموجب الطرق المتبعة رسمياً وقوانين التأمينات الاجتماعية والضرائب السارية.

المادة الرابعة: الملكية الفكرية وسرية أعمال الشركات
يلتزم الموظف التزاماً أبدياً بعدم إفشاء أسرار العمل وقوائم العملاء والمستندات التقنية التي تحت يده بموجب وظيفته، وتبقى كافة الأكواد وبراءات الاختراع والتطويرات الفكرية التي ينجزها أثناء عمله ملكاً خالصاً وأبدياً لصاحب العمل دون منازع.

المادة الخامسة: تسوية الخلافات والقانون الحاكم
يطبق على هذا العقد وتفسيره ونزاعاته أحكام قانون العمل المصري رقم 12 لسنة 2003 والمحكمة العمالية المختصة بنظر المنازعات العمالية بوزارة القوى العاملة والهجرة بجمهورية مصر العربية بمثابة المرجع الحصري المعتمد.

توقيع صاحب العمل (الطرف الأول): .............................................
توقيع الموظف (الطرف الثاني): .............................................`;
  } else if (templateId === 'temp-nda') {
    fallbackDoc = `اتفاقية عدم إفصاح متبادلة وحماية سرية بيانات وأصول الشركات الناشئة

تم تحرير هذا الاتفاق في القاهرة بين كل من:
الطرف الأول (المفصح): ${companyName}، ويمثلها قانوناً المستشار التنفيذي.
الطرف الثاني (المتلقي): ${secondParty}، والمسجل محله المختار والمختار للتراسل بمصر.

المادة الأولى: الغرض والتمهيد
حيث يتبادل الأطراف معلومات تكنولوجية وهياكل عمل استراتيجية لـ: "${details}"، يلتزم الطرف الثاني التزاماً صارماً بموجبه بعدم إفشاء أي جزء من المعلومات السرية لأي شخص أو مؤسسة أيا كانت وتحت أي غرض أو مسمى.

المادة الثانية: التعويض القانوني والشرط الجزائي
في حال ثبوت أي إفشاء أو استخدام غير مشروع من جانب المتلقي، يلتزم فوراً ودون حاجة لإنذار بدفع تعويض مالي تضامني جزائي قدره **${amount || "100,000"} جنيه مصري** مع عدم الإخلال بحق اللجوء للقضاء للمطالبة بوقف الإفشاء والتعويض الفعلي لتداعيات الضرر.

المادة الثالثة: القانون الواجب التطبيق
تخضع هذه الاتفاقية وتفسر طبقا لأحكام قانون التجارة المصري رقم 17 لسنة 1999 وتعديلاته وبما يفيد حماية منافسة العمل ونزاهة التعاملات التجارية الحرة.

توقيع الطرف الأول: ........................................
توقيع الطرف الثاني: ........................................`;
  } else {
    fallbackDoc = `صيغة وثيقة قانونية مصاغة ومعتمدة عبر منصة روافد

الاسم بالديباجة: ${templateTitle}
الأطراف المتعاقدة:
أولاً: ${companyName}
ثانياً: ${secondParty}

البنود والمواد الأساسية:
بناءً على البيانات المعطاة ومبادئ الاستشارات ومسائل المحاماة في مصر، تقرر صياغة المواد لتشتمل على الالتزام الفعلي للطرفين بأداء: ${details} بقيمة مالية تقديرية قدرها **${amount}** مع خضوع الاتفاق بكامله لأحكام المحكمة المدنية بجمهورية مصر العربية وتوقيعات الاستلام بنسختين بيدي كل متعاقد في التاريخ المعتمد.

توقيع الطرف الأول: ........................................
توقيع الطرف الثاني: ........................................`;
  }

  res.json({ content: fallbackDoc, mode: "mock" });
});

// 8. GEMINI EXTRACTION/REVIEW PDF OR IMAGE DOCUMENT ANALYSIS API
app.post("/api/ai/review-document", async (req, res) => {
  const { fileName, fileContent } = req.body;
  
  const systemInstructionReview = `أنت كبير مدققي العقود ومستشار تقييم المخاطر القانونية بمحكمة النقض وهيئة المستشارين المصرية المعنية بالقانون المدني وقانون العمل وقانون الشركات وقانون الإجراءات المصري.
مهمتك استلام نص المستند أو العقد المرفوع من العميل، وتحليله تحليلاً عميقاً وحصيفاً بناءً على القوانين المصرية الدستورية، المدنية، والجنائية والعمالية والاستثمارية.
صغ فحصك بدقة بناءً على المفاصل والأركان ومواد القانون المصري.`;

  if (ai && fileContent) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `الرجاء فحص العقد التالي وعنونته: ${fileName}\n\nنص ومضمون العقد:\n${fileContent}`,
        config: {
          systemInstruction: systemInstructionReview,
          responseMimeType: "application/json",
          temperature: 0.2,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: {
                type: Type.STRING,
                description: "درجة خطورة البند ككلمة واحدة فقط بالعربية: عالية أو متوسطة أو منخفضة"
              },
              compliance: {
                type: Type.STRING,
                description: "تقييم امتثال بنود العقد الحالي لقوانين وتشريعات جمهورية مصر العربية في جملة مفصلة واحدة."
              },
              risks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "مصفوفة تحتوي على 3 مخاطر قانونية أو ثغرات تعاقدية دقيقة على الأقل تم رصدها في صلب الصياغة مع ذكر ارتكازها للمواد الحاكمة من قوانين مصر."
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "مصفوفة تحتوي على تعديلات وصياغات احترازية قانونية ناصعة وبدائل بنود لحماية المتعاقد."
              },
              overallScore: {
                type: Type.INTEGER,
                description: "رقم من 0 لـ 100 يعبر عن درجة جودة وثقة وتكامل وأمان صياغة هذا العقد بقانون مصر."
              }
            },
            required: ["riskLevel", "compliance", "risks", "recommendations", "overallScore"]
          }
        }
      });
      
      const analysisJSON = JSON.parse(response.text || "{}");
      return res.json({ analysis: analysisJSON, mode: "api" });
    } catch (err) {
      console.error("Gemini Document review failed:", err);
    }
  }

  // Pure deterministic smart fallback document review when Gemini key is offline
  // Beautifully checks for key contract keywords and outputs structured evaluations
  const textLower = String(fileContent || "").toLowerCase();
  
  let riskLevel = "منخفضة";
  let overallScore = 90;
  let risks = [
    "عدم تضمن العقد لصيغة تحكيم مصرية واضحة لتفادي بطء التقاضي الاعتيادي.",
    "الخلو الفعلي للشرط الجزائي التفصيلي لمواجهة حالات التأخير في الوفاء والالتزام المدني.",
    "عدم كفاية بند الإخلاء التلقائي الفوري دون اللجوء لحكم قضائي عند الضرورة."
  ];
  let recommendations = [
    "إضافة صيغة الشرط الفاسخ الصريح طبقاً للمادة 158 من القانون المدني المصري ('يعتبر العقد مفسوخاً من تلقاء نفسه دون حاجة لحكم قضائي...').",
    "توطين النزاع ليكون الاختصاص القضائي لمحكمة شمال القاهرة أو جنوب القاهرة الابتدائية صراحة.",
    "تحديد مقدار التعويض الاتفاقي مسبقاً (الشرط الجزائي) لحمايتك وسرعة استصدار أمر الأداء المستعجل."
  ];

  if (textLower.includes("عقد") || textLower.includes("إيجار")) {
    riskLevel = "متوسطة";
    overallScore = 75;
    risks = [
      "خلو العقد من قيد الامتداد القانوني لورثة المستأجر مما قد يسبب نزاعات عائلية مستقبلاً.",
      "عدم تحديد الجهة المنوط بها تحمل تكاليف الصيانة الدورية الجسيمة وصيانة المصاعد والواجهات.",
      "عدم توثيق العقد بصيغة التنفيذ بالشهر العقاري بموجب المادة 2 من القانون 4 لسنة 1996 مما يلغي السند التنفيذي السريع."
    ];
    recommendations = [
      "احرص فوراً على التوجه لمكتب الشهر العقاري لتدوين إثبات التاريخ أو طلب 'الصيغة التنفيذية' على العقد لإتاحة الإخلاء بقوة البوليس مباشرة في حال الامتناع.",
      "تعديل المادة الخاصة بالصيانة وتوزيعها بوضوح (المستأجر للصيانة البسيطة الاستهلاكية، والمالك للهيكل والأساسات والآلات المشتركة)."
    ];
  } else if (textLower.includes("توكيل") || textLower.includes("قضية")) {
    riskLevel = "عالية";
    overallScore = 60;
    risks = [
      "إتاحة بند يبيح التصالح والقبول والإقرار بالحقوق والتنازل للوكيل دون الرجوع للموكل كتابياً في كل واقعة.",
      "شمول التوكيل لصلاحيات البيع للنفس وللغير مما يفقدكم السيطرة المطلقة على العقارات المملوكة.",
      "عدم تقييد التوكيل بمدة سريان محددة أو عدم ربطه برقم القضية الحالية فحسب."
    ];
    recommendations = [
      "الذهاب على الفور لإلغاء التوكيلات الرسمية العامة الفضفاضة واستبدالها بـ 'توكيل خاص بالخصومة والمرافعة في القضية رقم .. لسنة .. فقط'.",
      "إلغاء وإسقاط أي عبارة تبيح للوكيل (البيع للنفس والغير والتنازل عن الحقوق المترتبة بغير توقيع إضافي من صاحب الشأن)."
    ];
  }

  res.json({
    analysis: {
      riskLevel,
      compliance: "العقد مقبول بشكل مبدئي ولكنه يتطلب إدراج صياغات وقائية قوية لتفادي النزاعات طبقاً للمحاكم واللوائح المصرية.",
      risks,
      recommendations,
      overallScore
    },
    mode: "mock"
  });
});

// ---------------------- VITE / STATIC ROUTING ----------------------

async function bootstrap() {
  // Vite integration for development vs production static serve
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Rawafed Server] Full-Stack Server online at http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
