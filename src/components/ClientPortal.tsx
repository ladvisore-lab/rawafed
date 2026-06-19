/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  Calendar, 
  Video, 
  MessageSquare, 
  PhoneCall, 
  Clock, 
  Check, 
  ShieldAlert, 
  Layers, 
  Sparkles, 
  AlertTriangle,
  FileCheck,
  ChevronLeft,
  DollarSign,
  ChevronRight,
  Plus,
  Compass,
  X,
  Download,
  Send,
  History,
  HelpCircle,
  Copy
} from 'lucide-react';
import { Case, Consultation, Message } from '../types';
import { apiReviewLegalDocument, apiSaveBooking, apiFetchBookings, apiFetchCases, CustomReviewResult } from '../api';

interface ClientPortalProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
  initialImportedText?: string;
  initialImportedName?: string;
  onClearInitialImport?: () => void;
}

export default function ClientPortal({ 
  isRtl, 
  onAddLog,
  initialImportedText,
  initialImportedName,
  onClearInitialImport
}: ClientPortalProps) {
  const [activeCases, setActiveCases] = useState<Case[]>([]);
  const [bookings, setBookings] = useState<Consultation[]>([]);
  
  // File upload simulation (AI Document Review)
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewResult, setReviewResult] = useState<CustomReviewResult | null>(null);

  // Auto-review when document is imported from Google Drive
  useEffect(() => {
    if (initialImportedText) {
      setPastedText(initialImportedText);
      const fakeFile = { name: initialImportedName || 'Google Drive Doc' } as File;
      setUploadedFile(fakeFile);
      
      const autoReview = async () => {
        setIsReviewing(true);
        setReviewResult(null);
        if (onAddLog) {
          onAddLog(`Initiating auto AI review for Google Drive imported document: "${initialImportedName}"`);
        }
        try {
          const result = await apiReviewLegalDocument(initialImportedName || 'Google Drive Doc', initialImportedText);
          setReviewResult(result);
          
          const newAudit = {
            id: String(Date.now()),
            fileName: initialImportedName || 'Google Drive Doc',
            timestamp: new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US', { 
              hour: '2-digit', 
              minute: '2-digit', 
              day: 'numeric', 
              month: 'short' 
            }),
            result,
            content: initialImportedText
          };
          setReviewHistory(prev => [newAudit, ...prev]);
        } catch (err: any) {
          console.error(err);
        } finally {
          setIsReviewing(false);
          if (onClearInitialImport) {
            onClearInitialImport();
          }
        }
      };
      autoReview();
    }
  }, [initialImportedText, initialImportedName]);

  // AI Review Custom States
  const [showAnalysisSidebar, setShowAnalysisSidebar] = useState(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'overview' | 'risks' | 'recs' | 'chat'>('overview');
  const [reviewHistory, setReviewHistory] = useState<{ id: string; fileName: string; timestamp: string; result: CustomReviewResult; content: string }[]>([]);
  const [contractMessages, setContractMessages] = useState<Message[]>([]);
  const [newContractMessage, setNewContractMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Booking Form parameters
  const [clientName, setClientName] = useState('منى عبد اللطيف الشافعي');
  const [clientPhone, setClientPhone] = useState('01124578963');
  const [consultationType, setConsultationType] = useState<Consultation['type']>('تجاري');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingChannel, setBookingChannel] = useState<Consultation['channel']>('video');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingCompleted, setBookingCompleted] = useState(false);

  useEffect(() => {
    loadPortalData();
  }, []);

  const loadPortalData = async () => {
    const fetchedCases = await apiFetchCases();
    const fetchedBookings = await apiFetchBookings();
    
    // Filter cases representing current client simulation
    setActiveCases(fetchedCases.filter(c => c.clientName.includes("منى") || c.clientName.includes("شركة النيل") || c.clientName.includes("طارق")));
    setBookings(fetchedBookings);
  };

  // Drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      setUploadedFile(files[0]);
      simulateFileParsing(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setUploadedFile(files[0]);
      simulateFileParsing(files[0]);
    }
  };

  const simulateFileParsing = (file: File) => {
    // Generate simulated contract contents based on filename to feed AI
    let sampleContent = "";
    if (file.name.includes("إيجار") || file.name.includes("ايجار") || file.name.includes("rent")) {
      sampleContent = "عقد إيجار شقة سكينة كائنة برقم 10 شارع المهندسين الجيزة بالدور الأول. المالك المؤجر هو الأستاذ علاء رجب، والمستأجر هو منى عبد اللطيف الشافعي لقاء أجرة شهرية 7,000 جنيه وبند يبيح الإخلاء المباشر فورا دون الرجوع للمحامين.";
    } else if (file.name.includes("عمل") || file.name.includes("work") || file.name.includes("job")) {
      sampleContent = "عقد عمل محدد المدة ومقنن وصيغ بوزارة القوى العاملة بمصر بين شركة النيل للتنمية السياحية والمهندس طارق البدوي بفرض مسمى وظيفي مستشار هندسي، لقاء تعويض أساسي 12,000 وبند يتيح الفصل فورا دون إبداء مبرر أو إعلان مسبق.";
    } else {
      sampleContent = "توكيل رسمي متبادل عام في القضايا وبند يبيح للوكيل العام التصالح والتنزل والبيع للنفس والغير ومباشرة عقود التنازل بمطلق الحرية وبغير موافقة الموكل خطيا.";
    }
    setPastedText(sampleContent);
  };

  const handleReviewDocument = async () => {
    const content = pastedText || (isRtl ? "عقد توريد تجاري والشرط الجزائي محدد بـ 500,000 جنيه مصري وخلو من التحكيم." : "Commercial supply agreement, penalty clause is set to 500,000 EGP and lacks arbitration.");
    if (!content) return;

    setIsReviewing(true);
    setReviewResult(null);
    
    if (onAddLog) {
      onAddLog(`Client requested AI risk review for contract file: "${uploadedFile?.name || 'صيغة ملصقة'}"`);
    }

    try {
      const result = await apiReviewLegalDocument(uploadedFile?.name || 'مستند مخصص', content);
      setReviewResult(result);
      
      // Save state in history
      const newAudit = {
        id: String(Date.now()),
        fileName: uploadedFile?.name || (isRtl ? 'صيغة نصية ملصقة' : 'Pasted Text Draft'),
        timestamp: new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US', { 
          hour: '2-digit', 
          minute: '2-digit', 
          day: 'numeric', 
          month: 'short' 
        }),
        result,
        content
      };
      setReviewHistory(prev => [newAudit, ...prev]);

      // State the greeting inside contract Q&A
      setContractMessages([
        {
          id: 'greet-' + Date.now(),
          sender: 'ai',
          text: isRtl 
            ? `أهلاً بك في مستشار فحص العقود التفاعلي لـ "${uploadedFile?.name || 'النص الملصق'}"! 🛡️\nلقد قمت بفحص بنود هذا العقد بدقة وتقييم المخاطر وتحديد الثغرات الاستراتيجية.\n\nتفضل بطرح أسئلتك لتفسير أي مادة أو للاستفسار عن صياغة البنود الآمنة البديلة طبقاً للنظام المصري.`
            : `Welcome to the interactive contract advisor for "${uploadedFile?.name || 'Pasted content'}"! 🛡️\nI have audited this document's provisions and assessed its key vulnerabilities.\n\nAsk me any question to interpret specific clauses or request safer modifications aligned with Egypt regulations!`,
          timestamp: new Date().toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      // Pop open the sidebar drawer automatically!
      setActiveSidebarTab('overview');
      setShowAnalysisSidebar(true);

      if (onAddLog) {
        onAddLog(`AI document review completed with overall trust score: ${result.overallScore}%`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsReviewing(false);
    }
  };

  const handleSendContractMessage = async (textToSend?: string) => {
    const query = textToSend || newContractMessage;
    if (!query.trim() || isChatLoading) return;

    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    };

    setContractMessages(prev => [...prev, userMsg]);
    setNewContractMessage('');
    setIsChatLoading(true);

    try {
      const activeContent = pastedText || "عقد بدون نص مفصل.";
      const fullPromptContext = `أنت مساعد قانوني ذكي متخصص في القوانين المصرية. لقد قمت للتو بمراجعة وفحص العقد التالي:
---
${activeContent}
---
سألني المستخدم هذا السؤال المحدد حول العقد:
"${query}"

بناءً على نصوص ومواد القانون المصري، يرجى تقديم إجابة قانونية مدققة ومقننة، دقيقة للغاية وموضحة لمصالح المتعاقد. نظّم الإجابة في نقاط قصيرة.`;

      let answerText = "";
      try {
        const res = await fetch('/api/ai/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [], userQuery: fullPromptContext })
        });
        if (res.ok) {
          const data = await res.json();
          answerText = data.text;
        } else {
          throw new Error("Assistant API returned error");
        }
      } catch (err) {
        const qUpper = query.toLowerCase();
        if (qUpper.includes("المال") || qUpper.includes("مبلغ") || qUpper.includes("أتعاب") || qUpper.includes("payment") || qUpper.includes("fee")) {
          answerText = isRtl 
            ? "بناءً على الصياغة المدونة، الالتزام المالي محدد ومكتوب صراحة. يُنصح دائماً بربط الدفعات بمراحل إنجاز واضحة وتجنب السداد الكامل مقدماً. يرجى مراجعة الشرط الجزائي ليكون متناسباً لعدم الإخلال بالمادة 223 من القانون المدني المصري والتي تبيح للقاضي تخفيض التعويض الاتفاقي إذا ثبت مبالغته."
            : "Based on the wording, financial commitments are stated. It is advised to link payments clearly to verified milestones to guard liquidity. Ensure any liquidated damages adhere to Egyptian Civil Code Article 223, which allows judges to adjust extreme contractual compensation.";
        } else if (qUpper.includes("الغاء") || qUpper.includes("إنهاء") || qUpper.includes("تخارج") || qUpper.includes("cancel") || qUpper.includes("terminate")) {
          answerText = isRtl
            ? "يتعلق إنهاء التعاقد بمفهوم 'الشرط الفاسخ الصريح' طبقاً للمادة 158 من القانون المدني المصري. خلو العقد من هذا الشرط يحتم التوجه للقضاء لاستصدار حكم بالفسخ، وهو ما يستغرق أشهراً. من الجوهري إضافة بند: 'يحق لأي من الطرفين إخطار الآخر بالإنهاء قبل 30 يوماً وتعتبر الاتفاقية مفسوخة تلقائياً دون الحاجة إلى اللجوء لحكم قضائي مضني'."
            : "Contract termination relates to Article 158 of the Civil Code. Lacking a clear unilateral exit, you would need a tedious court decree to terminate. It is crucial to inject: 'Either party may terminate upon a 30-day written alert, rendering this contract dissolved without necessitating a judicial ruling'.";
        } else {
          answerText = isRtl
            ? "أهلاً بك. تشير قراءة المستند القانوني الحالي إلى وجود بنود تتطلب الحيطة وصياغة ضابطة للمسؤولية. توصياتنا هي إلحاق ملحق تعديلي (Addendum) معتمد من الطرفين لتجاوز ثغرات الشرط الجزائي وجهة فض المنازعات طبقا لأحكام قانون التحكيم المصري رقم 27 لسنة 1994 لتفادي روتين المحاكم."
            : "Welcome. Analysis of this draft suggests a high desirability of adding a liability-capping addendum. Our general guidance is to sign a mutual annex incorporating secure arbitration terms pursuant to Egyptian Arbitration Law No. 27 of 1994 to avoid traditional litigation inertia.";
        }
      }

      setContractMessages(prev => [...prev, {
        id: 'msg-' + Date.now(),
        sender: 'ai',
        text: answerText,
        timestamp: new Date().toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch {
      // General safety catch
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleCopyClause = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  const handleDownloadAnalysisReport = () => {
    if (!reviewResult) return;
    const textStr = `
=========================================
🛡️ تقرير فحص الامتثال القانوني وتقييم المخاطر 🛡️
صادر من منصة روافد الرقمية للتقنية القانونية الذكية
=========================================
اسم المستند المفحوص: ${uploadedFile?.name || 'مستند مخصص'}
تاريخ وتوقيت الفحص: ${new Date().toLocaleString(isRtl ? 'ar-EG' : 'en-US')}
-----------------------------------------
1. التقييم والنزاهة العامة:
- تقييم السلامة والأمان: %${reviewResult.overallScore} من 100
- درجة الخطورة الكلية: ${reviewResult.riskLevel}

2. تقييم الامتثال للتنظيم المصري الساري:
${reviewResult.compliance}

3. الثغرات القانونية والمخاطر ومواطن الضعف المرصودة:
${reviewResult.risks.map((r, i) => `${i + 1}. [خيار حرج] ${r}`).join('\n')}

4. التوصيات والصياغات الاحترازية البديلة الموصى بها ميكانيكياً:
${reviewResult.recommendations.map((rec, i) => `${i + 1}. [بند بديل] ${rec}`).join('\n\n')}

-----------------------------------------
صادر بموجب محاكاة القوانين المعبرة بمصر للالتزامات والشركات والعمل.
روافد - بوابتك للعدالة والامتثال الرقمي الذكي
=========================================
`;
    const blob = new Blob([textStr], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rawafed_Compliance_Report_${(uploadedFile?.name || 'Document').replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBookConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !bookingTime) return;

    const newBookingPayload: Partial<Consultation> = {
      clientName,
      clientPhone,
      type: consultationType,
      date: bookingDate,
      time: bookingTime,
      channel: bookingChannel,
      status: 'pending',
      notes: bookingNotes
    };

    try {
      const saved = await apiSaveBooking(newBookingPayload);
      if (saved) {
        setBookingCompleted(true);
        if (onAddLog) {
          onAddLog(`Client registered new appointment on ${bookingDate} at ${bookingTime}`);
        }
        setTimeout(() => {
          setBookingCompleted(false);
          setBookingDate('');
          setBookingTime('');
          setBookingNotes('');
        }, 4000);
        
        loadPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getRiskIconColor = (level: string) => {
    switch(level) {
      case 'عالية': return 'text-rose-600 bg-rose-50 border-rose-200';
      case 'متوسطة': return 'text-amber-600 bg-amber-50 border-amber-200';
      default: return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="client-portal-module">
      {/* Left Column: Active Cases & Booking Form */}
      <div className="xl:col-span-4 space-y-6">
        
        {/* Active Cases tracker widget */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-50 pb-2">
            <Compass size={18} className="text-[#C8A24A]" />
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
              {isRtl ? 'حالة دعاوك القضائية الجارية' : 'My Active Lawsuits'}
            </h4>
          </div>

          <div className="space-y-3">
            {activeCases.map((c) => (
              <div key={c.id} className="p-3.5 border border-slate-100 bg-slate-50/50 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-[10px] font-sans">
                  <span className="bg-slate-100 text-[#0B1F3A] px-2 py-0.5 rounded font-bold">{c.stage}</span>
                  <span className="font-mono text-slate-400">{c.number}</span>
                </div>
                <h5 className="font-bold text-slate-800 text-xs font-sans whitespace-pre-line line-clamp-1">{c.title}</h5>
                <div className="text-[10px] text-slate-500 font-sans flex items-center justify-between">
                  <span>{isRtl ? 'المحامي العام: ' : 'Attorney: '} <strong>{c.lawyerName}</strong></span>
                  {c.nextHearingDate && (
                    <span className="text-[#C8A24A] font-bold">جلسة: {c.nextHearingDate}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOOKING CONSULTATION FORM */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-md space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calendar size={18} className="text-[#0B1F3A]" />
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
              {isRtl ? 'حجز جلسة استشارية رسمية' : 'Book Legal Consultation'}
            </h4>
          </div>

          {bookingCompleted ? (
            <div className="text-center py-8 space-y-2 animate-in fade-in zoom-in duration-300">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-100">
                <Check size={24} />
              </div>
              <h5 className="font-bold text-slate-800 text-sm">{isRtl ? 'تم تقديم الطلب بنجاح!' : 'Booking Requested!'}</h5>
              <p className="text-xs text-slate-500 leading-relaxed px-4">
                {isRtl ? 'سيقوم طاقم مستشاري روافد بتأكيد تفاصيل الفيديو والموعد بالكامل والتراسل معك خلال دقائق.' : 'We will confirm video appointments parameters via dashboard notifications.'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleBookConsultation} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'الاسم بالكامل' : 'Your Name'}</label>
                  <input 
                    type="text" 
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'رقم الهاتف' : 'Your Phone'}</label>
                  <input 
                    type="text" 
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'التصنيف' : 'Category'}</label>
                  <select 
                    value={consultationType}
                    onChange={(e) => setConsultationType(e.target.value as Consultation['type'])}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
                  >
                    <option value="تجاري">{isRtl ? 'قانون تجاري' : 'Commercial'}</option>
                    <option value="شركات">{isRtl ? 'تأسيس شركات' : 'Establish LLC'}</option>
                    <option value="مدني">{isRtl ? 'نزاع مدني' : 'Civil Dispute'}</option>
                    <option value="أحوال شخصية">{isRtl ? 'أحوال شخصية وزوجي' : 'Family status'}</option>
                    <option value="عمل">{isRtl ? 'حقوق عمل وعمال' : 'Labor dispute'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'قناة الاجتماع' : 'Medium'}</label>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => setBookingChannel('video')}
                      className={`py-1 rounded text-[10px] font-bold flex flex-col items-center justify-center cursor-pointer border ${bookingChannel === 'video' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600 border-slate-100'}`}
                    >
                      <Video size={10} className="mb-0.5" />
                      <span>{isRtl ? 'مرئي' : 'Video'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingChannel('voice')}
                      className={`py-1 rounded text-[10px] font-bold flex flex-col items-center justify-center cursor-pointer border ${bookingChannel === 'voice' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600 border-slate-100'}`}
                    >
                      <PhoneCall size={10} className="mb-0.5" />
                      <span>{isRtl ? 'هاتف' : 'Call'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingChannel('chat')}
                      className={`py-1 rounded text-[10px] font-bold flex flex-col items-center justify-center cursor-pointer border ${bookingChannel === 'chat' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600 border-slate-100'}`}
                    >
                      <MessageSquare size={10} className="mb-0.5" />
                      <span>{isRtl ? 'كتابي' : 'Chat'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'اختر تاريخ اليوم' : 'Select Date'}</label>
                  <input 
                    type="date" 
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'اختر التوقيت المفضل' : 'Set Time'}</label>
                  <input 
                    type="time" 
                    required
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">{isRtl ? 'ما هي استشاراتك بالتفصيل؟' : 'Brief Query details'}</label>
                <textarea 
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  rows={2}
                  placeholder={isRtl ? 'أدخل لمحة سريعة ليدرسها المستشار قبل الاتصال...' : 'Describe your legal inquiry...'}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-bold py-2 px-3 rounded shadow-xs transition-all cursor-pointer"
              >
                {isRtl ? 'تأكيد الحجز الاستشاري' : 'Confirm consultation'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Right Column: AI CONTRACTS COMPLIANCE AUDITING REVIEWER */}
      <div className="xl:col-span-8 flex flex-col space-y-6">
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-md flex-1 flex flex-col justify-between space-y-4" id="smart-contract-inspector-pane">
          
          <div className="space-y-1.5 border-b border-slate-50 pb-3 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm font-sans flex items-center gap-2">
                <Sparkles size={16} className="text-[#C8A24A]" />
                {isRtl ? 'فاحص العقود الذكي ونظام تقييم المخاطر بمصر' : 'AI Contract Reviewer & Risk Assessment (Egypt)'}
              </h4>
              <p className="text-xs text-slate-400 font-sans">
                {isRtl ? 'قم بإرفاق أو كتابة نص أي عقد وسيتكفل خبير محاكاة المخاطر بفحصه طبقاً للقوانين المصرية.' : 'Upload or copy any agreement text to study risks relative to Egypt legislation.'}
              </p>
            </div>
            {reviewResult && (
              <button 
                onClick={() => { setReviewResult(null); setUploadedFile(null); setPastedText(''); }}
                className="text-xs text-[#0B1F3A] hover:text-[#C8A24A] hover:underline font-bold cursor-pointer"
              >
                {isRtl ? 'فحص عقد جديد' : 'Test New File'}
              </button>
            )}
          </div>

          {!reviewResult ? (
            /* FILE DROP ZONE */
            <div className="space-y-4 flex-1 flex flex-col">
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all flex flex-col items-center justify-center flex-1 cursor-pointer ${
                  isDragging 
                    ? 'border-[#C8A24A] bg-[#C8A24A]/5 text-[#0B1F3A]' 
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white text-slate-500 hover:border-[#0B1F3A]/40'
                }`}
              >
                <Upload size={36} className="text-slate-300 mb-2 animate-bounce" />
                <h5 className="font-bold text-slate-800 text-xs">
                  {uploadedFile ? `${uploadedFile.name}` : (isRtl ? 'اسحب ملف العقد القانوني أو اختر لرفعه' : 'Drag & drop contract files here')}
                </h5>
                <p className="text-[10px] text-slate-400 mt-1">
                  {isRtl ? 'يدعم الملفات النصية والصور السريعة ومستندات وورد' : 'Supports Docx, PDF, or text files'}
                </p>
                
                <input 
                  type="file" 
                  id="portal-file-uploader"
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".txt,.doc,.docx,.pdf"
                />
                <button
                  onClick={() => document.getElementById("portal-file-uploader")?.click()}
                  type="button"
                  className="mt-3 bg-slate-100 hover:bg-[#0B1F3A] text-slate-700 hover:text-white text-[11px] font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  {isRtl ? 'تصفح جهازك للتحميل' : 'Browse Files'}
                </button>
              </div>

              {/* Paste contract field as manual fallback */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">{isRtl ? 'أو انسخ والصق نص المذكرة/العقد هنا:' : 'Or paste your codified contract text below:'}</label>
                <textarea 
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  rows={4}
                  placeholder={isRtl ? 'مثال: إنه في يوم.. تم الاتفاق على إعطاء الطرف الأول توكيل عام يبيح له بيع الأصول للنفس والغير...' : 'e.g. Agreement is signed between party A and B to offer full representation...'}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50 focus:bg-white rounded-lg text-xs leading-relaxed text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
                />
              </div>

              <button
                onClick={handleReviewDocument}
                disabled={isReviewing || (!pastedText.trim() && !uploadedFile)}
                className="w-full bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40"
              >
                <Sparkles size={16} className="text-[#C8A24A]" />
                {isReviewing ? (isRtl ? 'يقوم خبير المخاطر بالفحص المعمق...' : 'AI is auditing contract risks...') : (isRtl ? 'تحليل ومراجعة العقد بالذكاء الاصطناعي' : 'Review & Audit Document via AI')}
              </button>

              {/* Review History Logs inside Base block */}
              {reviewHistory.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <History size={12} />
                    {isRtl ? 'سجل العمليات والفحوصات الأخيرة بالجلية:' : 'Recent AI Contract Audit History:'}
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {reviewHistory.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => {
                          setReviewResult(item.result);
                          showReviewInSidebar(item.result, item.content, item.fileName);
                        }}
                        className="p-2.5 border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between text-right transition-all font-sans"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-700 truncate">{item.fileName}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.timestamp}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            item.result.riskLevel === 'عالية' ? 'bg-rose-50 text-rose-600' :
                            item.result.riskLevel === 'متوسطة' ? 'bg-amber-50 text-amber-600' :
                            'bg-emerald-50 text-emerald-600'
                          }`}>
                            {item.result.riskLevel}
                          </span>
                          <span className="text-xs font-bold font-mono text-[#0B1F3A]">{item.result.overallScore}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* RESULTS AUDIT SUMMARY (CLICK TO RE-OPEN DETAILED SIDEBAR) */
            <div className="space-y-5 animate-in fade-in zoom-in duration-300 flex-1 flex flex-col justify-center py-6 text-center">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100">
                <FileCheck size={32} />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h4 className="text-base font-bold text-slate-800">
                  {isRtl ? 'تم الانتهاء من فحص وتدقيق المستند بنجاح!' : 'Document Auditing Completed Successfully!'}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {isRtl 
                    ? `قام نموذج الذكاء الاصطناعي برصد بعض الثغرات وحللها طبقاً للمواد القانونية المناسبة في مصر. النسبة العامة لأمان الصياغة الحالية هي %${reviewResult.overallScore}.` 
                    : `We analyzed compliance and indexed specific risks under Egypt judicial framework. Safety index registers at ${reviewResult.overallScore}%.`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto pt-2">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-400 block font-bold">{isRtl ? 'درجة الأمان والنزاهة' : 'Safety Score'}</span>
                  <span className="text-xl font-bold font-mono text-emerald-600">{reviewResult.overallScore}%</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-[9px] text-slate-400 block font-bold">{isRtl ? 'مستوى الخطورة' : 'Risk Level'}</span>
                  <span className={`text-xs font-bold uppercase block mt-1 ${
                    reviewResult.riskLevel === 'عالية' ? 'text-rose-600' :
                    reviewResult.riskLevel === 'متوسطة' ? 'text-amber-600' : 'text-emerald-600'
                  }`}>{reviewResult.riskLevel}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 justify-center max-w-md mx-auto pt-4 w-full">
                <button
                  onClick={() => setShowAnalysisSidebar(true)}
                  className="px-5 py-3 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white rounded-lg text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer w-full"
                >
                  <Sparkles size={14} className="text-[#C8A24A]" />
                  {isRtl ? 'فتح لوحة الفحص الجانبية التفاعلية' : 'Open Risk Assessment Sidebar'}
                </button>
                <button
                  onClick={handleDownloadAnalysisReport}
                  className="px-4 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer w-full sm:w-auto"
                >
                  <Download size={14} />
                  {isRtl ? 'تنزيل ملف التقرير (TXT)' : 'Download Report (TXT)'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL INTERACTIVE SIDEBAR COMPLIANCE DRAWER (RIGHT / LEFT PANEL) */}
      {showAnalysisSidebar && reviewResult && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans" id="ai-contract-sidebar-portal">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity cursor-pointer duration-200" 
            onClick={() => setShowAnalysisSidebar(false)} 
          />
          
          <div className={`absolute inset-y-0 ${isRtl ? 'left-0' : 'right-0'} max-w-xl w-full bg-white shadow-2xl flex flex-col h-full border-l border-slate-200 animate-in slide-in-from-right duration-300`}>
            {/* Sidebar Header */}
            <div className={`p-4 bg-[#0B1F3A] text-white flex items-center justify-between border-b ${isRtl ? 'flex-row-reverse text-right' : 'flex-row text-left'}`}>
              <div className="space-y-0.5">
                <h3 className="font-bold text-xs uppercase tracking-wider text-[#C8A24A] flex items-center gap-1.5">
                  <Sparkles size={14} />
                  {isRtl ? 'روافد للذكاء الاصطناعي القانوني' : 'Rawafed Intelligent Legal Tech'}
                </h3>
                <h4 className="font-bold text-sm text-white">
                  {isRtl ? 'تقرير فحص الامتثال وتقييم المخاطر' : 'Compliance Audit & Risk Assessment'}
                </h4>
              </div>
              <button 
                onClick={() => setShowAnalysisSidebar(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Sub-Header details */}
            <div className={`px-5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium ${isRtl ? 'flex-row-reverse text-right' : 'flex-row text-left'}`}>
              <div className="truncate max-w-[280px]">
                {isRtl ? 'مستند: ' : 'File: '} <strong className="text-slate-700">{uploadedFile?.name || (isRtl ? 'مضمون العقد يدوي' : 'Pasted Text')}</strong>
              </div>
              <div>
                <strong>{new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}</strong>
              </div>
            </div>

            {/* Navigation Tabs bar inside Sidebar */}
            <div className="flex border-b border-slate-100 bg-white sticky top-0 z-10 font-bold text-[11px] select-none text-slate-500">
              <button
                onClick={() => setActiveSidebarTab('overview')}
                className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
                  activeSidebarTab === 'overview' 
                    ? 'border-[#0B1F3A] text-[#0B1F3A] bg-slate-50/40' 
                    : 'border-transparent hover:text-slate-800 hover:bg-slate-50/20'
                }`}
              >
                {isRtl ? 'نظرة عامة والتقييم' : 'Overview & Rating'}
              </button>
              <button
                onClick={() => setActiveSidebarTab('risks')}
                className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
                  activeSidebarTab === 'risks' 
                    ? 'border-rose-500 text-rose-700 bg-rose-50/10' 
                    : 'border-transparent hover:text-slate-800 hover:bg-slate-50/20'
                }`}
              >
                {isRtl ? 'الثغرات والمخاطر' : 'Risks & Loopholes'}
              </button>
              <button
                onClick={() => setActiveSidebarTab('recs')}
                className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
                  activeSidebarTab === 'recs' 
                    ? 'border-emerald-500 text-emerald-700 bg-emerald-50/10' 
                    : 'border-transparent hover:text-slate-800 hover:bg-slate-50/20'
                }`}
              >
                {isRtl ? 'البنود الآمنة البديلة' : 'Proposed Clauses'}
              </button>
              <button
                onClick={() => setActiveSidebarTab('chat')}
                className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all flex items-center justify-center gap-1 ${
                  activeSidebarTab === 'chat' 
                    ? 'border-amber-500 text-amber-700 bg-amber-50/10' 
                    : 'border-transparent hover:text-slate-800 hover:bg-slate-50/20'
                }`}
              >
                <MessageSquare size={12} className="text-[#C8A24A]" />
                {isRtl ? 'استفسار تفاعلي' : 'Contract Chat'}
              </button>
            </div>

            {/* Sidebar Contents Area with beautiful layouts */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-right font-sans">
              
              {/* TAB 1: OVERVIEW */}
              {activeSidebarTab === 'overview' && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center space-y-4">
                    <span className="text-[10px] font-extrabold text-slate-400 block uppercase tracking-wider">
                      {isRtl ? 'تقييم السلامة وحصانة الصياغة الإجمالية لمصر' : 'CONSOLIDATED SAFETY & IMMUNITY INDEX'}
                    </span>
                    
                    {/* SVG Radial progress indicator */}
                    <div className="relative w-28 h-28 mx-auto flex items-center justify-center" id="score-gauge-ring">
                      <svg className="absolute w-full h-full transform -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          stroke="#E2E8F0"
                          strokeWidth="7"
                          fill="transparent"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          stroke={reviewResult.overallScore >= 80 ? '#10B981' : reviewResult.overallScore >= 60 ? '#F59E0B' : '#EF4444'}
                          strokeWidth="7"
                          fill="transparent"
                          strokeDasharray={2 * Math.PI * 48}
                          strokeDashoffset={2 * Math.PI * 48 * (1 - reviewResult.overallScore / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="text-center font-sans">
                        <span className="text-3xl font-extrabold text-slate-800 font-mono block">{reviewResult.overallScore}</span>
                        <span className="text-[9px] text-slate-400 font-bold block -mt-1 uppercase">{isRtl ? 'مؤشر أمان' : 'Immunity'}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold pb-1 uppercase border tracking-wider" style={{
                        color: reviewResult.riskLevel === 'عالية' ? '#E11D48' : reviewResult.riskLevel === 'متوسطة' ? '#D97706' : '#059669',
                        backgroundColor: reviewResult.riskLevel === 'عالية' ? '#FFF1F2' : reviewResult.riskLevel === 'متوسطة' ? '#FEF3C7' : '#ECFDF5',
                        borderColor: reviewResult.riskLevel === 'عالية' ? '#FDA4AF' : reviewResult.riskLevel === 'متوسطة' ? '#FCD34D' : '#6EE7B7'
                      }}>
                        <span className="w-2 h-2 rounded-full bg-current animate-pulse shrink-0" />
                        {isRtl ? `خطورة تعاقدية ملموسة: ${reviewResult.riskLevel}` : `Contractual Hazard: ${reviewResult.riskLevel}`}
                      </div>
                      <p className="text-[11px] text-slate-500 max-w-sm mx-auto leading-relaxed pt-1.5">
                        {reviewResult.riskLevel === 'عالية' 
                          ? (isRtl ? 'تحذير! الصياغة تحتوي على ثغرات تضر بحقوقك المدنية والتعويضات بشكل لافت.' : 'Caution! High flaws indexed which compromise standard representations and civil recoveries.') 
                          : reviewResult.riskLevel === 'متوسطة' 
                          ? (isRtl ? 'ينصح بإضافة بعض الضوابط الوقائية البديلة لضمان توازن أفضل للالتزام.' : 'Advised modification of penalty caps to maintain mutual consideration performance.')
                          : (isRtl ? 'عقد آمن ومستوفى للأركان العامة في المجمل، وتوصياتنا طفيفة إدارياً.' : 'Generally robust contract matching regulatory forms.')}
                      </p>
                    </div>
                  </div>

                  {/* Egyptian Law compliance narrative card */}
                  <div className="space-y-2 border-r-4 border-[#C8A24A] bg-[#C8A24A]/5 p-4 rounded-l-lg border border-slate-100/60">
                    <h5 className="font-bold text-[#0B1F3A] text-xs flex items-center justify-end gap-1.5">
                      {isRtl ? 'تقييم الامتثال للتنظيم والرقابة المصرية' : 'EGYPT CIVIL & COMMERCIAL CODES COMPLIANCE'}
                    </h5>
                    <p className="text-slate-600 text-[11px] leading-relaxed font-sans font-semibold text-justify whitespace-pre-line">
                      {reviewResult.compliance}
                    </p>
                  </div>

                  {/* Actions summary */}
                  <div className="pt-2 text-center">
                    <button 
                      onClick={handleDownloadAnalysisReport}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] hover:text-[#C8A24A] text-[11px] font-bold rounded-lg transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download size={13} />
                      {isRtl ? 'تحميل التقرير كملف نصي موثق' : 'Download report as plain document (TXT)'}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: SPECIFIC RISKS */}
              {activeSidebarTab === 'risks' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-rose-100 pb-2">
                    <span className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded font-mono border border-rose-100">
                      {reviewResult.risks.length} {isRtl ? 'مواطن خلل' : 'vulnerabilities'}
                    </span>
                    <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                      <AlertTriangle size={14} className="text-rose-600" />
                      {isRtl ? 'الثغرات ومواطن الأذى المرصودة في بنود العقد:' : 'Identified legal loopholes inside provisions:'}
                    </h5>
                  </div>

                  <div className="space-y-3">
                    {reviewResult.risks.map((risk, index) => (
                      <div key={index} className="p-4 border border-rose-100 bg-rose-50/20 rounded-xl space-y-1.5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-1.5 h-full bg-rose-500" />
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-[9px] font-bold text-rose-500 bg-white px-1.5 py-0.5 rounded-full ring-1 ring-rose-200 uppercase tracking-wider shrink-0 font-mono">
                            {isRtl ? `ثغرة ${index + 1}` : `LOOPHOLE ${index + 1}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-700 font-sans leading-relaxed text-justify whitespace-pre-line">
                          {risk}
                        </p>
                        
                        {/* Quick Advice Link */}
                        <div className="pt-1.5 border-t border-rose-100/50 flex align-middle justify-end">
                          <button
                            onClick={() => setActiveSidebarTab('recs')}
                            className="text-[9px] text-[#0B1F3A] hover:text-[#C8A24A] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <span>{isRtl ? 'رؤية البند الآمن المقترح المقابل' : 'Study compensatory amendment'}</span>
                            <ChevronLeft size={10} className="mt-0.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: RECOMMENDATIONS & CLIPPINGS */}
              {activeSidebarTab === 'recs' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                    <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded font-mono border border-emerald-100">
                      {reviewResult.recommendations.length} {isRtl ? 'توصيات' : 'reforms'}
                    </span>
                    <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                      <FileCheck size={14} className="text-emerald-600" />
                      {isRtl ? 'الصياغات الوقائية والبنود البديلة الموصى بها:' : 'Contract Safeguards & Alternate Clauses:'}
                    </h5>
                  </div>

                  <div className="space-y-3">
                    {reviewResult.recommendations.map((rec, index) => (
                      <div key={index} className="p-4 border border-emerald-100 bg-emerald-50/15 rounded-xl space-y-3.5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-1.5 h-full bg-emerald-500" />
                        
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-bold text-emerald-600 bg-white px-1.5 py-0.5 rounded-full ring-1 ring-emerald-200 uppercase tracking-wider shrink-0 font-mono">
                            {isRtl ? `التعديل ${index + 1}` : `MODIFICATION ${index + 1}`}
                          </span>
                        </div>

                        {/* Interactive copying card */}
                        <div className="space-y-1 bg-slate-50 border border-slate-100 rounded-lg p-3 text-right">
                          <div className="flex items-center justify-between text-[9px] font-sans font-bold text-slate-400 border-b border-slate-100/80 pb-1.5 mb-1.5">
                            <span>{isRtl ? 'الصياغات القانونية البديلة المقترحة لمصر' : 'SAFE REPLACEMENT CLAUSE (EGYPT)'}</span>
                            <button 
                              onClick={() => handleCopyClause(rec, index)}
                              className="text-[#0B1F3A] hover:bg-slate-200 p-1 px-1.5 rounded-md flex items-center gap-1 cursor-pointer transition-colors border border-slate-200 bg-white text-[9px]"
                            >
                              {copiedIndex === index ? (
                                <>
                                  <Check size={10} className="text-emerald-600" />
                                  <span className="text-emerald-600 font-bold">{isRtl ? 'تم نسخ البند' : 'Copied'}</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={10} />
                                  <span>{isRtl ? 'نسخ البند الآمن' : 'Copy'}</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-slate-800 font-sans leading-relaxed text-justify selection:bg-yellow-100">
                            {rec}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: INTERACTIVE CHATBOT EXPLORER */}
              {activeSidebarTab === 'chat' && (
                <div className="space-y-4 animate-in fade-in duration-200 flex flex-col h-[400px]">
                  <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                    <span className="text-[10px] text-slate-400 font-medium">
                      {isRtl ? 'إجابات فورية ذكية عن مستندك' : 'Instant context Q&A with Gemini'}
                    </span>
                    <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                      <HelpCircle size={14} className="text-[#C8A24A]" />
                      {isRtl ? 'مستشار العقود التفاعلي لـ روافد:' : 'Interactive Contract Advisor:'}
                    </h5>
                  </div>

                  {/* Messaging bubbles container */}
                  <div className="flex-1 overflow-y-auto space-y-3 px-1 py-1" id="sidebar-contract-chat-bubbles">
                    {contractMessages.map((msg) => (
                      <div 
                        key={msg.id} 
                        className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? (isRtl ? 'mr-auto items-start' : 'ml-auto items-end') : (isRtl ? 'ml-auto items-end' : 'mr-auto items-start')}`}
                      >
                        <div className={`p-3 rounded-2xl text-xs leading-relaxed text-justify ${
                          msg.sender === 'user' 
                            ? 'bg-slate-100 text-slate-800 rounded-tr-none' 
                            : 'bg-[#0B1F3A] text-white rounded-tl-none font-sans font-medium'
                        }`}>
                          <p className="whitespace-pre-line">{msg.text}</p>
                        </div>
                        <span className="text-[9px] text-slate-400 font-mono mt-1 px-1">{msg.timestamp}</span>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className={`flex flex-col ${isRtl ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                        <div className="p-3 bg-slate-50 border border-slate-100 text-[#0B1F3A] rounded-2xl text-xs rounded-tl-none flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-[#C8A24A] rounded-full animate-bounce delay-75" />
                          <span className="w-1.5 h-1.5 bg-[#C8A24A] rounded-full animate-bounce delay-150" />
                          <span className="w-1.5 h-1.5 bg-[#C8A24A] rounded-full animate-bounce delay-300" />
                          <span>{isRtl ? 'جاري قراءة بنود العقد والرد...' : 'Reading agreement terms...'}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Highlight suggestions */}
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 font-bold block">{isRtl ? 'أسئلة مقترحة موجهة للعقد الحالي:' : 'Suggested quick inquiries:'}</span>
                    <div className="flex flex-wrap gap-1 md:gap-1.5 justify-end">
                      <button 
                        onClick={() => handleSendContractMessage(isRtl ? "ما هي أكثر ثغرة مادية مقلقة في هذا العقد وكيف أعدلها؟" : "What is the most severe flaw in this contract and how do I fix it?")}
                        className="text-[9px] bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded px-2 py-1 text-slate-700 font-medium cursor-pointer transition-all"
                      >
                        {isRtl ? 'ما هي الثغرة الأكثر قلقاً وكيفية تعديلها؟' : 'Most severe flaw?'}
                      </button>
                      <button 
                        onClick={() => handleSendContractMessage(isRtl ? "هل يوجد بهذا العقد شروط جزائية أو التزامات مالية خفية؟" : "Are there hidden financial penalties?")}
                        className="text-[9px] bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded px-2 py-1 text-slate-700 font-medium cursor-pointer transition-all"
                      >
                        {isRtl ? 'هل يوجد شروط جزائية أو التزامات مالية خفية؟' : 'Hidden penalties?'}
                      </button>
                      <button 
                        onClick={() => handleSendContractMessage(isRtl ? "صغ لي بند اختصاص قضائي لفض الخلاف ليكون الاختصاص بالتراضي أو التحكيم." : "Suggest a proper arbitration clause for this contract.")}
                        className="text-[9px] bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded px-2 py-1 text-slate-700 font-medium cursor-pointer transition-all"
                      >
                        {isRtl ? 'صغ لي بند اختصاص قضائي أو تحكيم مصري.' : 'Proper arbitration clause?'}
                      </button>
                    </div>
                  </div>

                  {/* Chat sender input form */}
                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-50">
                    <input 
                      type="text"
                      disabled={isChatLoading}
                      value={newContractMessage}
                      onChange={(e) => setNewContractMessage(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSendContractMessage(); }}
                      placeholder={isRtl ? 'اسأل عن مدة الإيجار، الشرط الجزائي، أو بند الإنهاء...' : 'Ask about rent duration, penalties, or exits...'}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
                    />
                    <button
                      onClick={() => handleSendContractMessage()}
                      disabled={isChatLoading || !newContractMessage.trim()}
                      className="w-8 h-8 rounded-lg bg-[#0B1F3A] hover:bg-[#C8A24A] text-white flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors shrink-0"
                    >
                      <Send size={14} className={isRtl ? 'rotate-180' : ''} />
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Sidebar Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[11px] font-sans">
              <span className="text-slate-400 font-bold">{isRtl ? 'تطبيقات الذكاء الاصطناعي لروافد بمصر' : 'Rawafed Legal Solutions Ecosystem'}</span>
              <button 
                onClick={() => setShowAnalysisSidebar(false)}
                className="px-4 py-1.5 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-[10px] font-bold rounded cursor-pointer transition-all duration-200"
              >
                {isRtl ? 'إغلاق اللوحة' : 'Minimize'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Quick helper to fetch history audit viewing
  function showReviewInSidebar(result: CustomReviewResult, content: string, name: string) {
    setPastedText(content);
    setUploadedFile({ name } as File);
    setContractMessages([
      {
        id: 'greet-' + Date.now(),
        sender: 'ai',
        text: isRtl 
          ? `أهلاً بك مجدداً في مستشار العقود وبوابة فحص المذكرات! لقد قمت بتحميل الفحص التاريخي لـ "${name}".\n\nأنا جاهز للإجابة عن تساؤلاتك حول صياغة هذا المستند.`
          : `Welcome back! Loaded past audit files for "${name}".\n\nI am ready to help interpret its provisions or clauses!`,
        timestamp: new Date().toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setShowAnalysisSidebar(true);
  }
}
