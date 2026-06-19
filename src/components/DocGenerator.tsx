/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  ArrowRight, 
  Save, 
  Layers, 
  Edit3, 
  Search,
  CheckCheck,
  Printer,
  ChevronRight,
  Sparkle,
  CloudUpload
} from 'lucide-react';
import { DraftDocument } from '../types';
import { DOCUMENT_TEMPLATES } from '../data';
import { apiGenerateContract, apiSaveDraft, apiFetchDrafts } from '../api';
import { getAccessToken, googleSignIn } from '../lib/googleAuth';
import { uploadFileToDrive } from '../lib/googleDrive';

interface DocGeneratorProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
}

export default function DocGenerator({ isRtl, onAddLog }: DocGeneratorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [formFields, setFormFields] = useState<any>({});
  const [customInstructions, setCustomInstructions] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [draftedContent, setDraftedContent] = useState('');
  const [documentTitle, setDocumentTitle] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Previously saved drafts list
  const [savedDrafts, setSavedDrafts] = useState<DraftDocument[]>([]);
  const [draftsSearch, setDraftsSearch] = useState('');
  const [currentTab, setCurrentTab] = useState<'create' | 'history'>('create');
  const [selectedSavedDraft, setSelectedSavedDraft] = useState<DraftDocument | null>(null);

  const [isSavingToDrive, setIsSavingToDrive] = useState(false);
  const [driveSuccess, setDriveSuccess] = useState(false);

  const handleExportToGoogleDrive = async () => {
    if (!draftedContent) return;
    setIsSavingToDrive(true);
    setDriveSuccess(false);
    try {
      let activeToken = await getAccessToken();
      if (!activeToken) {
        if (onAddLog) {
          onAddLog('No cached Google Drive session. Prompting secure connection popup.');
        }
        const authRes = await googleSignIn();
        if (authRes) {
          activeToken = authRes.accessToken;
        }
      }
      
      if (!activeToken) {
        throw new Error(isRtl ? 'تم إلغاء عملية تسجيل الدخول الآمن' : 'Sign in process was not authorized');
      }

      const fileName = documentTitle.trim() ? (documentTitle.endsWith('.txt') ? documentTitle : `${documentTitle}.txt`) : `عقد_جاهز_${Date.now()}.txt`;
      if (onAddLog) {
        onAddLog(`Initiating multipart upload for: "${fileName}" directly onto user's Google Drive.`);
      }

      await uploadFileToDrive(activeToken, fileName, draftedContent, 'text/plain');
      setDriveSuccess(true);
      if (onAddLog) {
        onAddLog(`Draft successfully exported and saved in Google Drive folders!`);
      }
      setTimeout(() => setDriveSuccess(false), 4000);
    } catch (err: any) {
      console.error(err);
      alert(isRtl 
        ? `عذراً، فشل تصدير المستند لقوقل درايف: ${err.message || err}` 
        : `Could not export to Google Drive: ${err.message || err}`
      );
    } finally {
      setIsSavingToDrive(false);
    }
  };

  useEffect(() => {
    loadSavedDrafts();
  }, []);

  const loadSavedDrafts = async () => {
    const data = await apiFetchDrafts();
    setSavedDrafts(data);
  };

  const handleSelectTemplate = (temp: any) => {
    setSelectedTemplate(temp);
    // Initialize form fields with empty values
    const fieldsInit: any = {};
    temp.fields.forEach((f: any) => {
      fieldsInit[f.key] = '';
    });
    setFormFields(fieldsInit);
    setDraftedContent('');
    setDocumentTitle(temp.name);
    setIsSaved(false);
  };

  const handleInputChange = (key: string, value: string) => {
    setFormFields((prev: any) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleDraftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate) return;
    setIsGenerating(true);
    setDraftedContent('');
    
    if (onAddLog) {
      onAddLog(`Initiated AI Legal draft for: "${selectedTemplate.name}"`);
    }

    try {
      const content = await apiGenerateContract(
        selectedTemplate.id, 
        formFields, 
        customInstructions
      );
      setDraftedContent(content);
      
      if (onAddLog) {
        onAddLog(`AI document drafted successfully.`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!draftedContent) return;
    
    const draft: Partial<DraftDocument> = {
      title: documentTitle || selectedTemplate?.name || 'مستند قانوني',
      category: selectedTemplate?.category || 'مدني',
      content: draftedContent,
      clientName: formFields.lessee || formFields.employee || formFields.receiving || formFields.principal || 'عميل عام',
      status: 'draft'
    };

    const saved = await apiSaveDraft(draft);
    if (saved) {
      setIsSaved(true);
      loadSavedDrafts();
      if (onAddLog) {
        onAddLog(`Lawyer saved template draft to database: "${draft.title}"`);
      }
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(draftedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${documentTitle}</title>
          <style>
            body { 
              font-family: 'Amiri', 'Cairo', serif; 
              padding: 40px; 
              line-height: 1.8; 
              direction: rtl; 
              color: #1a202c;
            }
            h1, h2, h3 { font-family: 'Cairo', sans-serif; text-align: center; }
            .contract-box { border: 2px solid #000; padding: 25px; margin-top: 20px; }
            .signatures { display: flex; justify-content: space-between; margin-top: 50px; }
          </style>
          <link href="https://fonts.googleapis.com/css2?family=Amiri&family=Cairo:wght@700&display=swap" rel="stylesheet">
        </head>
        <body onload="window.print();window.close();">
          <h2>منصة روافد القانونية الرقمية</h2>
          <div class="contract-box">
            ${draftedContent.replace(/\n/g, '<br/>')}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredDrafts = savedDrafts.filter(d => 
    d.title.toLowerCase().includes(draftsSearch.toLowerCase()) ||
    d.clientName.toLowerCase().includes(draftsSearch.toLowerCase()) ||
    d.content.toLowerCase().includes(draftsSearch.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-md overflow-hidden" id="document-generator-module">
      {/* Sub Tabs */}
      <div className="flex bg-slate-100 border-b border-slate-200" id="doc-tabs">
        <button
          onClick={() => { setCurrentTab('create'); setSelectedSavedDraft(null); }}
          className={`flex-1 py-3.5 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            currentTab === 'create' && !selectedSavedDraft
              ? 'bg-white text-[#0B1F3A]' 
              : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
          }`}
        >
          <Sparkles size={14} className="text-[#C8A24A]" />
          {isRtl ? 'صياغة وثيقة بالذكاء الاصطناعي' : 'Generate Premium AI Contract'}
        </button>
        <button
          onClick={() => { setCurrentTab('history'); setSelectedSavedDraft(null); }}
          className={`flex-1 py-3.5 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            currentTab === 'history' || selectedSavedDraft
              ? 'bg-white text-[#0B1F3A]' 
              : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
          }`}
        >
          <Layers size={14} className="text-slate-500" />
          {isRtl ? 'أرشيف وصيغ العقود المحفوظة' : 'Saved Drafts Archive'}
        </button>
      </div>

      <div className="p-6">
        {/* CREATE TAB */}
        {currentTab === 'create' && !selectedSavedDraft && (
          <div className="space-y-6">
            {!selectedTemplate ? (
              // Step 1: Select Template
              <div className="space-y-4">
                <div className="text-center max-w-md mx-auto py-4">
                  <h4 className="font-bold text-slate-800 text-lg">
                    {isRtl ? 'اختر قالب العقد أو الصيغة القانونية المطلوبة' : 'Select legal format or agreement template'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {isRtl ? 'سنساعدك بجمع بيانات الأطراف والبنود وتشكيل عقد فوري متكامل خاضع للقوانين واللوائح في مصر.' : 'We gather contractor parameters and render formatted law agreements.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="template-options-grid">
                  {DOCUMENT_TEMPLATES.map((temp) => (
                    <div
                      key={temp.id}
                      onClick={() => handleSelectTemplate(temp)}
                      className="p-5 border border-slate-100 hover:border-[#C8A24A]/40 bg-slate-50/50 hover:bg-white rounded-xl shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                    >
                      <div>
                        <div className="p-2.5 bg-slate-100 text-[#0B1F3A] rounded-lg w-10 h-10 flex items-center justify-center mb-3">
                          <FileText size={20} />
                        </div>
                        <h5 className="font-bold text-slate-800 text-sm mb-1 group-hover:text-[#0B1F3A] transition-colors font-sans">
                          {temp.name}
                        </h5>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                          {temp.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/80 text-[10px] text-slate-400">
                        <span className="font-sans font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {temp.category}
                        </span>
                        <span className="text-[#C8A24A] font-bold flex items-center gap-0.5">
                          {isRtl ? 'تعبئة الصياغة' : 'Fill Form'}
                          <ChevronRight size={12} className={`${isRtl ? 'rotate-180' : ''}`} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Step 2: Fill Parameters & Generate
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="wizard-generation-layout">
                {/* Parameters Form Column */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <button
                      onClick={() => setSelectedTemplate(null)}
                      className="text-xs text-slate-500 hover:text-[#0B1F3A] flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <ArrowRight size={14} className={`${isRtl ? 'rotate-0' : 'rotate-180'}`} />
                      {isRtl ? 'الرجوع للقوالب' : 'Back to Templates'}
                    </button>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">
                      {selectedTemplate.category}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm font-sans flex items-center gap-2">
                    <Sparkle size={16} className="text-[#C8A24A]" />
                    {selectedTemplate.name}
                  </h4>

                  <form onSubmit={handleDraftSubmit} className="space-y-4">
                    {selectedTemplate.fields.map((f: any) => (
                      <div key={f.key}>
                        <label className="text-xs font-semibold text-slate-600 block mb-1">
                          {f.label} *
                        </label>
                        <input
                          type="text"
                          required
                          value={formFields[f.key] || ''}
                          onChange={(e) => handleInputChange(f.key, e.target.value)}
                          placeholder={f.placeholder}
                          className="w-full px-3 py-2 border border-slate-200 focus:border-[#0B1F3A] focus:bg-white bg-slate-50 rounded-lg text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]/30 transition-all"
                        />
                      </div>
                    ))}

                    {/* Custom clauses */}
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        {isRtl ? 'شروط خاصة أو تعليمات للذكاء الاصطناعي' : 'Special Clauses or Custom AI Guidelines'}
                      </label>
                      <textarea
                        value={customInstructions}
                        onChange={(e) => setCustomInstructions(e.target.value)}
                        rows={3}
                        placeholder={isRtl ? 'مثلاً: إضافة بند يقضي بأنه في حال النزاع يتم التراضي ودياً مالم يتم الذهاب لمركز القاهرة الإقليمي للتحكيم...' : 'e.g. Include arbitration clause under Cairo Regional Center CRCICA...'}
                        className="w-full px-3 py-2 border border-slate-200 focus:border-[#0B1F3A] focus:bg-white bg-slate-50 rounded-lg text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]/30 transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="w-full bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-md transition-all duration-300 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles size={16} className="text-[#C8A24A]" />
                      {isGenerating ? (isRtl ? 'جاري الصياغة الفقهية الفورية...' : 'Drafting via Legal AI...') : (isRtl ? 'صياغة العقد بالذكاء الاصطناعي' : 'Draft Contract via AI')}
                    </button>
                  </form>
                </div>

                {/* Live Drafting Editor Column */}
                <div className="lg:col-span-7 flex flex-col h-[550px] border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
                  {/* Top Editor controls */}
                  <div className="bg-slate-900 px-5 py-3 text-white flex items-center justify-between">
                    <span className="text-xs font-semibold flex items-center gap-1">
                      <Edit3 size={14} className="text-[#C8A24A]" />
                      {isRtl ? 'محرر الصياغة والتحرير' : 'Active Draft & Document Editor'}
                    </span>
                    
                    {draftedContent && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleCopy}
                          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-[#C8A24A] rounded-md transition-colors text-xs font-sans flex items-center gap-1 cursor-pointer"
                          title={isRtl ? 'نسخ النص بالكامل' : 'Copy drafted text'}
                        >
                          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                          <span className="hidden sm:inline">{copied ? (isRtl ? 'تم النسخ' : 'Copied') : (isRtl ? 'نسخ' : 'Copy')}</span>
                        </button>
                        <button
                          onClick={handlePrint}
                          className="p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded-md transition-colors text-xs font-sans flex items-center gap-1 cursor-pointer"
                          title={isRtl ? 'طباعة / تصدير PDF' : 'Print / Export PDF'}
                        >
                          <Printer size={14} />
                          <span className="hidden sm:inline">{isRtl ? 'طباعة' : 'Print'}</span>
                        </button>
                        <button
                          onClick={handleExportToGoogleDrive}
                          disabled={isSavingToDrive}
                          className={`p-1.5 rounded-md transition-all text-xs font-sans flex items-center gap-1.5 cursor-pointer border border-transparent ${
                            driveSuccess 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-gradient-to-r from-sky-600 to-[#0B1F3A] text-white hover:from-sky-700 hover:to-slate-900'
                          } disabled:opacity-50`}
                          title={isRtl ? 'حفظ ومزامنة فورية بقوقل درايف' : 'Instant Save & Sync to Google Drive'}
                        >
                          {driveSuccess ? <CheckCheck size={14} className="text-white" /> : <CloudUpload size={14} />}
                          <span className="hidden sm:inline">
                            {isSavingToDrive 
                              ? (isRtl ? 'جاري النقل...' : 'Syncing...') 
                              : driveSuccess 
                                ? (isRtl ? 'تم بدرايف' : 'Saved to Drive') 
                                : (isRtl ? 'تصدير لدرايف' : 'To Drive')}
                          </span>
                        </button>
                        <button
                          onClick={handleSaveDraft}
                          className="p-1.5 bg-[#C8A24A] text-white hover:bg-white hover:text-[#0B1F3A] rounded-md transition-all text-xs font-sans flex items-center gap-1 cursor-pointer"
                          title={isRtl ? 'حفظ بملف القضية' : 'Save Draft'}
                        >
                          {isSaved ? <CheckCheck size={14} className="text-white" /> : <Save size={14} />}
                          <span className="hidden sm:inline">{isSaved ? (isRtl ? 'تم الحفظ' : 'Saved') : (isRtl ? 'حفظ الأرشيف' : 'Save')}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {draftedContent ? (
                    <div className="flex-1 p-5 flex flex-col space-y-3 bg-white">
                      <div className="flex items-center gap-2">
                        <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 font-sans">{isRtl ? 'تسمية المستند:' : 'Document Title:'}</label>
                        <input 
                          type="text" 
                          value={documentTitle}
                          onChange={(e) => setDocumentTitle(e.target.value)}
                          className="text-xs bg-slate-50 border-none rounded px-2 py-1 font-bold font-sans text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]"
                        />
                      </div>
                      <textarea
                        value={draftedContent}
                        onChange={(e) => setDraftedContent(e.target.value)}
                        className="flex-1 w-full border border-slate-100 rounded-lg p-5 font-serif text-slate-800 leading-relaxed text-base tracking-wide resize-none focus:outline-none focus:ring-1 focus:ring-[#C8A24A]/30 bg-white"
                        dir="rtl"
                      />
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
                      <FileText size={48} className="text-slate-200 mb-3 animate-pulse" />
                      <p className="text-xs font-semibold">
                        {isGenerating 
                          ? (isRtl ? 'أنتظر من فضلك.. جاري الاتصال بالذكاء الاصطناعي وصياغة القانون الحاكم...' : 'Please wait, legal AI is formulating agreement clauses...')
                          : (isRtl ? 'أدخل البيانات واضغط صياغة باليسار لنولد لك هنا البنود مباشرة.' : 'Fill out parameters and click draft to render contract text here.')
                        }
                      </p>
                      {isGenerating && (
                        <div className="w-40 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-4">
                          <div className="bg-[#C8A24A] h-full rounded-full animate-marquee duration-1000 w-[50%]" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* HISTORY OR DETAILED ARCHIVE VIEW */}
        {(currentTab === 'history' || selectedSavedDraft) && (
          <div className="space-y-4">
            {!selectedSavedDraft ? (
              // Saved drafts index list
              <div className="space-y-4">
                <div className="relative">
                  <span className={`absolute inset-y-0 flex items-center px-4.5 text-slate-400 ${isRtl ? 'right-0' : 'left-0'}`}>
                    <Search size={16} />
                  </span>
                  <input
                    type="text"
                    value={draftsSearch}
                    onChange={(e) => setDraftsSearch(e.target.value)}
                    placeholder={isRtl ? 'ابحث في أرشيف العقود والمذكرات المحفوظة...' : 'Search in saved drafts archival...'}
                    className={`w-full py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs border-none rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]/30 transition-all ${isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'}`}
                  />
                </div>

                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden" id="saved-drafts-list">
                  {filteredDrafts.length > 0 ? (
                    filteredDrafts.map((d) => (
                      <div 
                        key={d.id}
                        className="p-5 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors"
                      >
                        <div className="space-y-1">
                          <h5 className="font-bold text-slate-800 text-sm font-sans flex items-center gap-1.5">
                            <FileText size={16} className="text-[#0B1F3A]" />
                            {d.title}
                          </h5>
                          <div className="flex items-center gap-3 text-[10px] text-slate-400 font-sans">
                            <span>{isRtl ? 'العميل: ' : 'Client: '} <strong className="text-slate-600">{d.clientName}</strong></span>
                            <span>•</span>
                            <span>{d.date}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100/50 px-2 py-1 rounded">
                            {d.category}
                          </span>
                          <button
                            onClick={() => setSelectedSavedDraft(d)}
                            className="bg-slate-100 hover:bg-[#0B1F3A] text-slate-700 hover:text-white font-bold text-xs p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            {isRtl ? 'عرض وتحرير' : 'View / Edit'}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center text-slate-400 bg-slate-50/50" id="drafts-empty">
                      <FileText size={40} className="mx-auto text-slate-300 mb-2" />
                      <p className="text-xs font-semibold">{isRtl ? 'لم نجد أي وثائق محفوظة في الأرشيف حالياً.' : 'Archive feels empty.'}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Viewing Selected saved draft in the active editor!
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <button
                    onClick={() => setSelectedSavedDraft(null)}
                    className="text-xs text-slate-500 hover:text-[#0B1F3A] flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <ArrowRight size={14} className={`${isRtl ? 'rotate-0' : 'rotate-180'}`} />
                    {isRtl ? 'الرجوع للأرشيف' : 'Back to Archive'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setSelectedTemplate({ category: selectedSavedDraft.category, name: selectedSavedDraft.title });
                        setDraftedContent(selectedSavedDraft.content);
                        setDocumentTitle(selectedSavedDraft.title);
                        setSelectedSavedDraft(null);
                        setCurrentTab('create');
                      }}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      {isRtl ? 'فتح في محرر الصياغة' : 'Open in Drafting Editor'}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 font-serif leading-relaxed text-slate-800 text-base tracking-wide whitespace-pre-line relative" dir="rtl">
                  {selectedSavedDraft.content}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
