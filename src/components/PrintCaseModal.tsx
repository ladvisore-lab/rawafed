/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Case } from '../types';
import { Printer, X, FileText, Check, Copy, Download } from 'lucide-react';

interface PrintCaseModalProps {
  caseItem: Case;
  isRtl: boolean;
  onClose: () => void;
}

export default function PrintCaseModal({ caseItem, isRtl, onClose }: PrintCaseModalProps) {
  const [editableNotes, setEditableNotes] = useState(
    isRtl
      ? `بناءً على المادة (131) من القانون المدني المصري والمواد المرتبطة بوقائع الدعوى، نتشرف بعرض الوقائع الموضحة أدناه أمام عدالة المحكمة الموقرة، ملتمسين إصدار الحكم العادل لصالح الموكل.\n\nالدفوع والطلبات:\n1. الدفع بأعمال نص الشرط الفاسخ الصريح طبقاً للعقد.\n2. إلزام المعلن إليه بالمصاريف ومقابل أتعاب المحاماة.\n\nتأصيل الوقائع:\n${caseItem.description}`
      : `Pursuant to the provisions of Egyptian Civil Code No. 131 of 1948, we respectfully submit this legal motion on behalf of the client before the honorable court.\n\nDefense & Claims:\n1. Enforce the express forfeiture clauses under contract terms.\n2. Demand matching legal fees and compensatory damages.\n\nCase Narrative:\n${caseItem.description}`
  );

  const [institutionName, setInstitutionName] = useState(isRtl ? 'مكتب الأستاذ أحمد فوزي - للمحاماة والاستشارات القانونية' : 'Al-Fawzy Legal Chambers & Attorneys at Law');
  const [copied, setCopied] = useState(false);

  // Trigger print
  const handlePrint = () => {
    window.print();
  };

  const handleDownloadDocument = () => {
    const textStr = `
=========================================
${isRtl ? 'مضبطة ومذكرة دفاع وقائع قانونية' : 'Legal Petition - Case Summary'}
${isRtl ? 'صادرة من منصة روافد الرقمية' : 'Generated via Rawafed Intelligent Legal Tech'}
=========================================
${isRtl ? 'المكتب الاستشاري والتاريخ:' : 'Legal Chamber & Date:'} ${institutionName} | ${currentDate}
${isRtl ? 'بوابة العدالة الرقمية - روافد' : 'Rawafed Digital Justice Access'}
-----------------------------------------
${isRtl ? 'اسم وموضوع الدعوى والخصومة:' : 'Case Title / Claim:'} ${caseItem.title}
${isRtl ? 'رقم قيد الجدول بالمجمع:' : 'Court Case Number:'} ${caseItem.number}
${isRtl ? 'المحكمة الموطئ لها الخصام:' : 'Competent Court:'} ${caseItem.court}
${isRtl ? 'الصفة القانونية والموكل:' : 'Client Name:'} ${caseItem.clientName}
${isRtl ? 'المستشار القانوني المكلف:' : 'Assigned Attorney:'} ${caseItem.lawyerName}
${isRtl ? 'درجة التقاضي:' : 'Litigation Stage:'} ${caseItem.stage}
${isRtl ? 'تاريخ الجلسة القضائية المقررة:' : 'Upcoming Hearing Date:'} ${caseItem.nextHearingDate || (isRtl ? 'غير محددة' : 'Not set')}
-----------------------------------------
${isRtl ? 'التدابير الممنهجة والدفوع والطلبات المستندة:' : 'Substantive Facts, Narratives & Defense Claims:'}
-----------------------------------------
${editableNotes}

-----------------------------------------
${isRtl ? 'البيان المالي المرفق ومصاريف المجمع:' : 'Retainer & Financial Statement:'}
- ${isRtl ? 'أتعاب الموكل المبرمة للمكتب:' : 'Concluded Legal Retainer Fee:'} EGP ${caseItem.fees?.toLocaleString() || '0'}
- ${isRtl ? 'الرسوم ومصاريف المجمع الإدارية:' : 'Documented Expenses & Court Fees:'} EGP ${caseItem.expenses?.toLocaleString() || '0'}

-----------------------------------------
${isRtl ? 'توقيع المحامي الموكل والمحضر:' : 'Attorney Signoff:'} 
..................................................
${isRtl ? 'تأشيرة مكتب الاستشارة ورئيس النيابة:' : 'Consulate Registrar Stamp:'} 
..................................................
`;
    const blob = new Blob([textStr], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${caseItem.title.replace(/\s+/g, '_')}_legal_memo.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(`
=========================================
${isRtl ? 'مذكرة دفاع وقائع قانونية صادر من منصة روافد' : 'Legal Petition Exported via Rawafed Platform'}
=========================================
${isRtl ? 'المكتب الاستشاري:' : 'Legal Chamber:'} ${institutionName}
${isRtl ? 'اسم القضية:' : 'Case Title:'} ${caseItem.title}
${isRtl ? 'رقم القضية بالقضاء:' : 'Court Case Number:'} ${caseItem.number}
${isRtl ? 'المحكمة المختصة:' : 'Competent Court:'} ${caseItem.court}
${isRtl ? 'درجة التقاضي:' : 'Litigation Stage:'} ${caseItem.stage}
${isRtl ? 'اسم الموكل:' : 'Client Name:'} ${caseItem.clientName}
${isRtl ? 'الجلسة القادمة:' : 'Upcoming Hearing:'} ${caseItem.nextHearingDate || (isRtl ? 'غير محددة' : 'Not set')}

-----------------------------------------
${isRtl ? 'تفاصيل المذكرة والوقائع الحاصلة:' : 'Memorandum & Substantive Facts:'}
-----------------------------------------
${editableNotes}
    `);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentDate = new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 font-sans text-right" id="print-case-modal">
      
      {/* Dynamic print-override styles */}
      <style>{`
        @media print {
          /* Hide everything first */
          body * {
            visibility: hidden;
            background: none !important;
          }
          /* Show only the printable document sheet container */
          #preview-print-sheet-wrapper, #preview-print-sheet-wrapper * {
            visibility: visible;
          }
          #preview-print-sheet-wrapper {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            margin: 0 !important;
            padding: 1.5cm !important;
            box-shadow: none !important;
            border: none !important;
            direction: ${isRtl ? 'rtl' : 'ltr'};
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-white rounded-2xl max-w-4xl w-full flex flex-col max-h-[90vh] shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Toolbar Header */}
        <div className="px-6 py-4 bg-[#0B1F3A] text-white flex justify-between items-center select-none shrink-0 no-print">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-[#C8A24A] text-slate-950 font-mono text-[10px] font-extrabold rounded">
              PDF / PRINT
            </span>
            <h3 className="font-bold text-sm tracking-tight">
              {isRtl ? 'تجهيز وتصنيف المستند والتقرير القانوني (روافد)' : 'Prepare Custom Legal Motion Report'}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-300 hover:text-white rounded-lg p-1.5 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Dynamic Customizers Panel - no print */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100 gap-4 grid grid-cols-1 md:grid-cols-2 text-xs no-print select-none">
          <div className="space-y-1.5">
            <label className="block text-slate-500 font-bold">{isRtl ? 'الترويسة والجهة المصدرة للائحة:' : 'Letterhead Issuer Title:'}</label>
            <input 
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-semibold text-slate-800 focus:outline-[#0B1F3A]"
            />
          </div>
          <div className="flex items-end justify-end gap-2.5 pt-2 flex-wrap sm:flex-nowrap">
            <button
              onClick={handleCopyText}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer text-xs"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              <span>{copied ? (isRtl ? 'تم نسخ النص' : 'Copied') : (isRtl ? 'نسخ المقال كمتن' : 'Copy Text')}</span>
            </button>
            <button
              onClick={handleDownloadDocument}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer text-xs"
              title={isRtl ? "تحميل المسودة كملف نصي مستقل" : "Download as raw text format"}
            >
              <Download size={14} />
              <span>{isRtl ? 'تنزيل اللائحة (TXT)' : 'Download (TXT)'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 bg-[#C8A24A] hover:bg-[#b08b3e] text-slate-950 font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-all cursor-pointer text-xs shrink-0"
            >
              <Printer size={14} />
              <span>{isRtl ? 'بدء الطباعة وحفظ PDF' : 'Print & Export to PDF'}</span>
            </button>
          </div>
        </div>

        {/* Legal Paper Sandbox Scrollable Pane */}
        <div className="p-6 bg-slate-100 overflow-y-auto flex-1 select-text">
          
          <div className="mb-4 text-center text-[11px] text-slate-500 font-sans tracking-wide no-print">
            💡 {isRtl ? 'يمكنك تحرير متن التكييف القانوني والدفوع بالأسفل مباشرة في ورقة المعاينة قبل المباشرة بالطباعة.' : 'You can customize the legal narrative and arguments directly on the paper preview below before printing.'}
          </div>

          {/* Printable Sheet */}
          <div 
            id="preview-print-sheet-wrapper"
            className="bg-white mx-auto max-w-[21cm] p-10 md:p-14 border border-slate-200 shadow-sm relative text-slate-900 font-serif leading-relaxed"
            style={{ direction: isRtl ? 'rtl' : 'ltr', minHeight: '29.7cm' }}
          >
            {/* Elegant Double Border Frame Cues typical in Egyptian Juridical Motions */}
            <div className="absolute inset-4 border border-double border-slate-300 pointer-events-none rounded sm:inset-6"></div>
            
            <div className="relative z-10 p-2 sm:p-4">
              
              {/* Header Letterhead */}
              <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3 mb-6 font-sans text-xs">
                <div className="space-y-1 text-slate-850">
                  <p className="font-bold text-[13px]">{institutionName}</p>
                  <p className="text-slate-500">{isRtl ? 'بوابة العدالة الرقمية - روافد' : 'Rawafed Digital Justice Access'}</p>
                  <p className="text-slate-500">{isRtl ? 'هاتف الاستفسارات العام' : 'Inquiries Hotline'}</p>
                </div>
                
                {/* Simulated emblem for justice scale, classical style */}
                <div className="flex flex-col items-center gap-1 px-3 py-1 border border-slate-200 bg-slate-50 rounded">
                  <span className="text-[18px] leading-none text-[#C8A24A] font-serif">⚖</span>
                  <span className="text-[8px] font-bold text-slate-400 capitalize">{isRtl ? 'شعار الحق لجمهورية مصر' : 'Justice Access'}</span>
                </div>

                <div className="space-y-1 text-left text-slate-500 font-mono">
                  <p className="font-bold text-slate-800">{currentDate}</p>
                  <p>Ref: RAW-{caseItem.id.slice(0, 8).toUpperCase()}</p>
                  <p className="bg-slate-100 text-slate-800 px-1 rounded-sm text-[9px] w-fit font-bold inline-block">{caseItem.stage}</p>
                </div>
              </div>

              {/* Legal Motion Main Title */}
              <div className="text-center my-6 space-y-1.5 select-all">
                <h1 className="text-xl md:text-2xl font-bold text-slate-950 font-serif text-center underline decoration-slate-400 underline-offset-8">
                  {isRtl ? 'مستخلص لائحة ومذكرة دفاع قانونية معتمدة' : 'Official Legal Fact-Finding Motion'}
                </h1>
                <p className="text-[11px] text-slate-500 font-mono uppercase tracking-widest">
                  {isRtl ? 'سجل القضايا المقيد الكترونياً بمنصة روافد' : 'Digitally Registered Under Rawafed Legal Infrastructure'}
                </p>
              </div>

              {/* Metadata Double Border Bento Table */}
              <div className="my-6 border-2 border-double border-slate-900 bg-slate-50/50 rounded p-4 font-sans text-xs grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6 text-slate-800 select-all">
                <div>
                  <span className="text-slate-400 font-bold block mb-0.5">{isRtl ? 'رقم ووصف الخصومة القضائية:' : 'Docket Case Title / Claim:'}</span>
                  <span className="font-bold text-[#0B1F3A] text-sm font-serif">{caseItem.title}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block mb-0.5">{isRtl ? 'رقم قيد الجدول بالمجمع:' : 'Court Register / Index Number:'}</span>
                  <span className="font-mono font-bold text-slate-700 bg-white border border-slate-100 px-1.5 py-0.5 rounded text-[11px] inline-block">{caseItem.number}</span>
                </div>

                <hr className="col-span-1 md:col-span-2 border-slate-200 my-1" />

                <div>
                  <span className="text-slate-400 font-bold block mb-0.5">{isRtl ? 'المحكمة الموطئ لها الخصام:' : 'Trial Competent Court / Hall:'}</span>
                  <span className="font-bold">{caseItem.court}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block mb-0.5">{isRtl ? 'الصفة القانونية لطالب المذكرة:' : 'Assertive Client Persona:'}</span>
                  <span className="font-bold text-amber-900">{caseItem.clientName} ({isRtl ? 'بصفته موكلاً رئيسياً' : 'Appointed client principal'})</span>
                </div>

                <hr className="col-span-1 md:col-span-2 border-slate-200 my-1" />

                <div>
                  <span className="text-slate-400 font-bold block mb-0.5">{isRtl ? 'المستشار القانوني المكلف:' : 'Assigned Attorney in Charge:'}</span>
                  <span className="font-bold">{caseItem.lawyerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block mb-0.5">{isRtl ? 'تاريخ الجلسة القضائية الوشيكة:' : 'Upcoming Hearing date scheduled:'}</span>
                  <span className="font-bold text-red-750 font-mono">{caseItem.nextHearingDate || (isRtl ? 'قيد المراجعة بجدول القلم' : 'Pending docket schedule')}</span>
                </div>
              </div>

              {/* Editable Facts Section inside the Paper */}
              <div className="my-6 space-y-2">
                <h4 className="text-sm font-extrabold text-slate-950 font-sans border-r-4 border-[#C8A24A] pr-2 flex items-center gap-1.5 select-none no-print">
                  <FileText size={14} className="text-[#C8A24A]" />
                  <span>{isRtl ? 'الوقائع المعروضة والأسانيد القانونية المقررة ومطالب القضية:' : 'Substantive Facts, Narratives & Defense Claims:'}</span>
                </h4>
                
                {/* Print View of Editable Content */}
                <div className="hidden print:block text-slate-900 text-xs text-justify font-serif leading-8 whitespace-pre-wrap select-all">
                  {editableNotes}
                </div>

                {/* Edit View of Content */}
                <textarea
                  value={editableNotes}
                  onChange={(e) => setEditableNotes(e.target.value)}
                  className="w-full bg-slate-50/20 hover:bg-slate-50/60 focus:bg-white border border-slate-300 rounded-xl p-4 text-xs font-serif leading-7 text-slate-900 focus:outline-none focus:border-[#C8A24A] transition-all h-[260px] resize-none print:hidden"
                  placeholder={isRtl ? "اكتب أسانيد المذكرة القانونية هنا..." : "Draft legal motion text here..."}
                />
              </div>

              {/* Retainer and financial statement for record */}
              <div className="my-6 p-4 bg-slate-50 border border-slate-200.5 rounded-lg text-xs grid grid-cols-2 md:grid-cols-2 gap-4 font-sans text-slate-800">
                <div>
                  <span className="text-slate-400 font-semibold block">{isRtl ? 'أتعاب الموكل المبرمة للمكتب:' : 'Concluded Legal Retainer Fee:'}</span>
                  <span className="font-mono font-bold text-slate-900">EGP {caseItem.fees?.toLocaleString() || '0'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">{isRtl ? 'الرسوم ومصاريف المجمع الإدارية:' : 'Documented Expenses & Court Fees:'}</span>
                  <span className="font-mono font-bold text-slate-900">EGP {caseItem.expenses?.toLocaleString() || '0'}</span>
                </div>
              </div>

              {/* Signature Blocks */}
              <div className="mt-14 pt-6 border-t border-dashed border-slate-300 grid grid-cols-2 gap-8 text-xs font-sans text-center select-none">
                <div className="space-y-4">
                  <p className="font-bold text-slate-600">{isRtl ? 'توقيع المحامي الموكل والمحضر' : 'Attorney in Charge Signature'}</p>
                  <div className="h-10"></div>
                  <p className="text-slate-400">..................................................</p>
                </div>
                <div className="space-y-4">
                  <p className="font-bold text-slate-600">{isRtl ? 'تأشيرة مكتب الاستشارة ورئيس النيابة' : 'Consulate Registrar & Signoff'}</p>
                  <div className="h-10"></div>
                  <p className="text-slate-400">..................................................</p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Modal Footer Controls - no print */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0 no-print select-none">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            {isRtl ? 'إغلاق النوافذ' : 'Close Sandbox'}
          </button>
          <button
            onClick={handleDownloadDocument}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={13} />
            <span>{isRtl ? 'تنزيل اللائحة (TXT)' : 'Download (TXT)'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-[#0B1F3A] hover:bg-[#C8A24A] hover:text-white text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Printer size={13} />
            <span>{isRtl ? 'طباعة وحفظ المستند (PDF)' : 'Print / Export PDF'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
