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
  Compass
} from 'lucide-react';
import { Case, Consultation } from '../types';
import { apiReviewLegalDocument, apiSaveBooking, apiFetchBookings, apiFetchCases, CustomReviewResult } from '../api';

interface ClientPortalProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
}

export default function ClientPortal({ isRtl, onAddLog }: ClientPortalProps) {
  const [activeCases, setActiveCases] = useState<Case[]>([]);
  const [bookings, setBookings] = useState<Consultation[]>([]);
  
  // File upload simulation (AI Document Review)
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewResult, setReviewResult] = useState<CustomReviewResult | null>(null);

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
    const content = pastedText || "عقد توريد تجاري والشرط الجزائي محدد بـ 500,000 جنيه مصري وخلو من التحكيم.";
    if (!content) return;

    setIsReviewing(true);
    setReviewResult(null);
    
    if (onAddLog) {
      onAddLog(`Client requested AI risk review for contract file: "${uploadedFile?.name || 'صيغة ملصقة'}"`);
    }

    try {
      const result = await apiReviewLegalDocument(uploadedFile?.name || 'مستند مخصص', content);
      setReviewResult(result);
      if (onAddLog) {
        onAddLog(`AI document review completed with overall trust score: ${result.overallScore}%`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsReviewing(false);
    }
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
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-md flex-1 flex flex-col justify-between space-y-4">
          
          <div className="space-y-1.5 border-b border-slate-50 pb-3 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm font-sans flex items-center gap-2">
                <Sparkles size={16} className="text-[#C8A24A]" />
                {isRtl ? 'فاحص العقود الذكي ونظام تقييم المخاطر' : 'AI Contract Reviewer & Risk Assessment'}
              </h4>
              <p className="text-xs text-slate-400 font-sans">
                {isRtl ? 'قم بإرفاق أو كتابة نص أي عقد وسيتكفل خبير محاكاة المخاطر بفحصه طبقاً للقوانين المصرية.' : 'Upload or copy any agreement text to study risks relative to Egypt legislation.'}
              </p>
            </div>
            {reviewResult && (
              <button 
                onClick={() => { setReviewResult(null); setUploadedFile(null); setPastedText(''); }}
                className="text-xs text-[#0B1F3A] hover:underline font-bold"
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
            </div>
          ) : (
            /* RESULTS AUDIT SCREEN */
            <div className="space-y-5 animate-in fade-in zoom-in duration-300 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Score panel */}
                <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-100 text-center space-y-1 flex flex-col justify-center">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">{isRtl ? 'التقييم والنزاهة العامة' : 'Integration Score'}</span>
                  <p className="text-3xl font-bold font-mono text-[#0B1F3A]">
                    {reviewResult.overallScore}%
                  </p>
                  <span className="text-[9px] text-[#C8A24A] font-bold">{isRtl ? 'مستحسن تلافي الثغرات' : 'Advised modification'}</span>
                </div>

                {/* Risk Level Panel */}
                <div className={`p-4.5 rounded-xl border text-center space-y-1 flex flex-col justify-center ${getRiskIconColor(reviewResult.riskLevel)}`}>
                  <span className="text-[10px] font-bold opacity-75 block uppercase">{isRtl ? 'درجة الخطورة التعاقدية' : 'Detected Risk Level'}</span>
                  <p className="text-2xl font-bold">
                    {reviewResult.riskLevel}
                  </p>
                  <span className="text-[9px] font-bold">{isRtl ? 'بناءً على الصياغات الحالية' : 'Relative to current code'}</span>
                </div>

                {/* Law Compliance summary */}
                <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-100 flex flex-col justify-center">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase text-center mb-1">{isRtl ? 'تقييم الامتثال للتنظيم المصري' : 'Egypt Law Compliance'}</span>
                  <p className="text-xs text-slate-600 leading-relaxed text-center font-sans font-medium line-clamp-3">
                    {reviewResult.compliance}
                  </p>
                </div>
              </div>

              {/* Specific Risks list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3">
                <div className="space-y-2 border-r-2 border-rose-500 bg-rose-50/25 p-4 rounded-l-lg border border-slate-100">
                  <h5 className="font-bold text-rose-800 text-xs flex items-center gap-1">
                    <AlertTriangle size={14} />
                    {isRtl ? 'الثغرات والمخاطر المرصودة:' : 'Identified contract legal risks:'}
                  </h5>
                  <ul className="space-y-1.5 list-disc list-inside text-slate-700 text-xs leading-relaxed">
                    {reviewResult.risks.map((risk, rIdx) => (
                      <li key={rIdx}>{risk}</li>
                    ))}
                  </ul>
                </div>

                {/* Recommendations list */}
                <div className="space-y-2 border-r-2 border-emerald-500 bg-emerald-50/25 p-4 rounded-l-lg border border-slate-100">
                  <h5 className="font-bold text-emerald-800 text-xs flex items-center gap-1">
                    <FileCheck size={14} />
                    {isRtl ? 'تعديلات وتوصيات حمائية بديلة:' : 'Actionable safeguarding adjustments:'}
                  </h5>
                  <ul className="space-y-1.5 list-disc list-inside text-slate-700 text-xs leading-relaxed">
                    {reviewResult.recommendations.map((rec, rcIdx) => (
                      <li key={rcIdx} className="text-slate-800 font-medium">{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
