/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Layers, 
  Calendar, 
  DollarSign, 
  Plus, 
  Check, 
  Clock, 
  FileText, 
  AlertCircle, 
  Search, 
  UserPlus, 
  Trash2, 
  PlusCircle, 
  User,
  Activity,
  Award,
  BookOpen,
  Edit,
  Printer
} from 'lucide-react';
import { Case, Hearing } from '../types';
import { apiFetchCases, apiSaveCase, apiFetchHearings, apiSaveHearing, apiDeleteCase } from '../api';
import PrintCaseModal from './PrintCaseModal';

interface CaseManagementProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
}

export default function CaseManagement({ isRtl, onAddLog }: CaseManagementProps) {
  const [cases, setCases] = useState<Case[]>([]);
  const [hearings, setHearings] = useState<Hearing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('الكل');

  // Modal to Add/Edit Case
  const [showCaseForm, setShowCaseForm] = useState(false);
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [printCaseItem, setPrintCaseItem] = useState<Case | null>(null);
  const [caseToDelete, setCaseToDelete] = useState<{ id: string; title: string } | null>(null);
  const [caseTitle, setCaseTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [court, setCourt] = useState('');
  const [caseNum, setCaseNum] = useState('');
  const [caseStage, setCaseStage] = useState<Case['stage']>('ابتدائية');
  const [nextHearingDate, setNextHearingDate] = useState('');
  const [description, setDescription] = useState('');
  const [fees, setFees] = useState('');
  const [expenses, setExpenses] = useState('');
  const [caseType, setCaseType] = useState('عام');
  const [lawyerName, setLawyerName] = useState('الأستاذ أحمد فوزي');

  // Modal to Add Hearing
  const [showHearingForm, setShowHearingForm] = useState(false);
  const [targetCaseId, setTargetCaseId] = useState('');
  const [hearingDate, setHearingDate] = useState('');
  const [hearingRoom, setHearingRoom] = useState('');
  const [hearingPurpose, setHearingPurpose] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const fetchedCases = await apiFetchCases();
    const fetchedHearings = await apiFetchHearings();
    setCases(fetchedCases);
    setHearings(fetchedHearings);
  };

  const handleOpenCreateCase = () => {
    setEditingCaseId(null);
    setCaseTitle('');
    setClientName('');
    setCourt('');
    setCaseNum('');
    setCaseStage('ابتدائية');
    setNextHearingDate('');
    setDescription('');
    setFees('');
    setExpenses('');
    setCaseType('عام');
    setLawyerName('الأستاذ أحمد فوزي');
    setShowCaseForm(true);
  };

  const handleOpenEditCase = (c: Case) => {
    setEditingCaseId(c.id);
    setCaseTitle(c.title || '');
    setClientName(c.clientName || '');
    setCourt(c.court || '');
    setCaseNum(c.number || '');
    setCaseStage(c.stage || 'ابتدائية');
    setNextHearingDate(c.nextHearingDate || '');
    setDescription(c.description || '');
    setFees(c.fees?.toString() || '');
    setExpenses(c.expenses?.toString() || '');
    setCaseType(c.type || 'عام');
    setLawyerName(c.lawyerName || 'الأستاذ أحمد فوزي');
    setShowCaseForm(true);
  };

  const handleDeleteCase = (id: string, title: string) => {
    setCaseToDelete({ id, title });
  };

  const confirmDeleteCase = async () => {
    if (!caseToDelete) return;
    try {
      const success = await apiDeleteCase(caseToDelete.id);
      if (success) {
        if (onAddLog) {
          onAddLog(`Lawyer deleted Case: "${caseToDelete.title}"`);
        }
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCaseToDelete(null);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitle || !clientName) return;

    const newCasePayload: Partial<Case> = {
      title: caseTitle,
      clientName: clientName,
      court: court,
      number: caseNum,
      stage: caseStage,
      nextHearingDate: nextHearingDate,
      description: description,
      fees: Number(fees) || 0,
      expenses: Number(expenses) || 0,
      type: caseType,
      lawyerName: lawyerName,
      status: 'active'
    };

    if (editingCaseId) {
      newCasePayload.id = editingCaseId;
    }

    try {
      const saved = await apiSaveCase(newCasePayload);
      if (saved) {
        if (onAddLog) {
          if (editingCaseId) {
            onAddLog(`Lawyer updated Case ID "${editingCaseId}": "${caseTitle}"`);
          } else {
            onAddLog(`Lawyer logged new Case: "${caseTitle}" for client "${clientName}"`);
          }
        }
        setShowCaseForm(false);
        setEditingCaseId(null);
        // Clear inputs
        setCaseTitle('');
        setClientName('');
        setCourt('');
        setCaseNum('');
        setNextHearingDate('');
        setDescription('');
        setFees('');
        setExpenses('');
        
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateHearing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCaseId || !hearingDate) return;

    const matchedCase = cases.find(c => c.id === targetCaseId);
    if (!matchedCase) return;

    const newHearingPayload: Partial<Hearing> = {
      caseId: targetCaseId,
      caseTitle: matchedCase.title,
      date: hearingDate,
      courtRoom: hearingRoom,
      purpose: hearingPurpose,
      status: 'upcoming'
    };

    try {
      const saved = await apiSaveHearing(newHearingPayload);
      if (saved) {
        // Update direct nextHearingDate in selected Case
        await apiSaveCase({
          id: targetCaseId,
          nextHearingDate: hearingDate
        });

        if (onAddLog) {
          onAddLog(`Lawyer scheduled newly timed Hearing linked to: "${matchedCase.title}"`);
        }
        setShowHearingForm(false);
        setTargetCaseId('');
        setHearingDate('');
        setHearingRoom('');
        setHearingPurpose('');
        
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Calculations for KPI numbers
  const totalFees = cases.reduce((acc, curr) => acc + (curr.fees || 0), 0);
  const totalExpenses = cases.reduce((acc, curr) => acc + (curr.expenses || 0), 0);
  const activeCasesCount = cases.filter(c => c.status === 'active').length;
  const pendingCasesCount = cases.filter(c => c.status === 'pending').length;

  // Render court stage Arabic labels in filter
  const stages = isRtl ? ['الكل', 'تحقيق', 'ابتدائية', 'استئناف', 'نقض'] : ['All', 'Investigation', 'Primary', 'Appeal', 'Cassation'];

  const getStageMapping = (stg: string) => {
    if (isRtl) return stg;
    switch(stg) {
      case 'All': return 'الكل';
      case 'Investigation': return 'تحقيق';
      case 'Primary': return 'ابتدائية';
      case 'Appeal': return 'استئناف';
      case 'Cassation': return 'نقض';
      default: return 'الكل';
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.number.toLowerCase().includes(searchQuery.toLowerCase());
    
    const internalStage = getStageMapping(stageFilter);
    const matchesStage = internalStage === 'الكل' || c.stage === internalStage;
    
    return matchesSearch && matchesStage;
  });

  return (
    <div className="space-y-6" id="case-management-module">
      
      {/* SaaS analytics numbers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-financial-analytics">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-sans">{isRtl ? 'إجمالي الأتعاب المتعاقد عليها' : 'Total Retainers contracted'}</span>
            <p className="text-xl font-bold font-mono text-[#0B1F3A]">
              EGP {totalFees.toLocaleString()}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-sans">{isRtl ? 'مصاريف المحاكم والقضايا اليومية' : 'Lodged Court Expenses'}</span>
            <p className="text-xl font-bold font-mono text-[#C8A24A]">
              EGP {totalExpenses.toLocaleString()}
            </p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-full">
            <Activity size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-sans">{isRtl ? 'الدعاوى والمنازعات النشطة' : 'Active Lawsuits'}</span>
            <p className="text-xl font-bold font-mono text-slate-800">
              {activeCasesCount} {isRtl ? 'قضايا' : 'Cases'}
            </p>
          </div>
          <div className="p-3 bg-slate-100 text-[#0B1F3A] rounded-full">
            <Layers size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 font-sans">{isRtl ? 'قضايا تحت قيد التجهيز التأسيسي' : 'Pending Approvals'}</span>
            <p className="text-xl font-bold font-mono text-amber-600">
              {pendingCasesCount} {isRtl ? 'قيد المراجعة' : 'Pending'}
            </p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-500 rounded-full">
            <Clock size={20} />
          </div>
        </div>
      </div>

      {/* Control panel and filters */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between bg-white p-5 rounded-xl border border-slate-100 shadow-xs" id="cases-filtering-bar">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <span className={`absolute inset-y-0 flex items-center px-4.5 text-slate-400 ${isRtl ? 'right-0' : 'left-0'}`}>
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRtl ? 'ابحث باسم الموكل، موضوع الدعوى، رقم القضية الكلي والجزئي...' : 'Search by client, title, court code...'}
              className={`w-full py-2 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs text-slate-800 border-none rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]/30 transition-all ${isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'}`}
            />
          </div>
          
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {stages.map((stg, sIdx) => (
              <button
                key={sIdx}
                onClick={() => setStageFilter(stg)}
                className={`text-[11px] px-3.5 py-2 rounded-lg font-bold transition-all shadow-xs shrink-0 cursor-pointer border ${
                  stageFilter === stg 
                    ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#C8A24A]' 
                    : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-600'
                }`}
              >
                {stg}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHearingForm(true)}
            className="bg-[#C8A24A] hover:bg-amber-600 text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Calendar size={14} />
            {isRtl ? 'إدراج جلسة تحقيق' : 'Add Court Hearing'}
          </button>
          
          <button
            onClick={handleOpenCreateCase}
            className="bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
          >
            <Plus size={15} />
            {isRtl ? 'تأسيس ملف قضية جديدة' : 'Open New Case File'}
          </button>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="cases-workspace">
        {/* Cases Listing Section */}
        <div className="xl:col-span-8 space-y-4">
          <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">{isRtl ? 'جدول ملفات الدعاوى السارية بالقضاء' : 'Active Court Case Files'}</h4>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" id="cases-list">
            {filteredCases.length > 0 ? (
              filteredCases.map((c) => (
                <div 
                  key={c.id}
                  className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-mono text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        {c.number}
                      </span>
                      <span className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase ${
                        c.stage === 'نقض' ? 'bg-indigo-50 text-indigo-700' :
                        c.stage === 'استئناف' ? 'bg-teal-50 text-teal-700' :
                        c.stage === 'ابتدائية' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {c.stage}
                      </span>
                    </div>

                    <h5 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 mb-1 font-sans hover:text-[#0B1F3A] transition-colors">
                      {c.title}
                    </h5>

                    {c.nextHearingDate ? (
                      <div className="mt-2 mb-3 bg-amber-500/5 border border-amber-500/10 text-[#C8A24A] text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 w-fit font-sans">
                        <Calendar size={12} />
                        <span>{isRtl ? `الجلسة القادمة: ${c.nextHearingDate}` : `Next Hearing: ${c.nextHearingDate}`}</span>
                      </div>
                    ) : (
                      <div className="mt-2 mb-3 bg-slate-50 border border-slate-100 text-slate-400 text-[10.5px] px-3 py-1 rounded-lg flex items-center gap-1.5 w-fit font-sans">
                        <Clock size={11} />
                        <span>{isRtl ? 'بلا جلسات مجدولة' : 'No upcoming date'}</span>
                      </div>
                    )}

                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
                      {c.description}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-2 flex items-center justify-between text-xs text-slate-400 font-sans">
                    <div className="flex items-center gap-1">
                      <User size={12} className="text-[#C8A24A]" />
                      <span className="text-slate-600 font-semibold">{c.clientName}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPrintCaseItem(c)}
                        title={isRtl ? "تصدير وطباعة تفاصيل القضية والمذكرة (PDF)" : "Print & Export Litigation Details to PDF"}
                        className="p-1.5 bg-slate-50 hover:bg-amber-50 text-slate-600 hover:text-[#C8A24A] rounded transition-all cursor-pointer"
                      >
                        <Printer size={12} />
                      </button>
                      <button
                        onClick={() => handleOpenEditCase(c)}
                        title={isRtl ? "تعديل القضية" : "Edit Case"}
                        className="p-1.5 bg-slate-50 hover:bg-[#0B1F3A]/10 text-slate-600 hover:text-[#0B1F3A] rounded transition-all cursor-pointer"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteCase(c.id, c.title)}
                        title={isRtl ? "حذف القضية" : "Delete Case"}
                        className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded transition-all cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-200" id="filtered-cases-empty">
                <AlertCircle size={36} className="mx-auto text-slate-200 mb-2" />
                <p className="text-xs font-semibold">{isRtl ? 'لم يتم العثور على أي قضايا مطابقة لبحثك.' : 'No cases matching active filters.'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Hearings Calendar / Schedule Side-Section */}
        <div className="xl:col-span-4 space-y-4">
          <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">{isRtl ? 'رول واجندة الجلسات الأقرب' : 'Agended Court Hearings Schedule'}</h4>
          
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs space-y-4" id="hearings-schedule">
            <div className="divide-y divide-slate-100 space-y-3">
              {hearings.length > 0 ? (
                hearings.slice(0, 5).map((hear) => {
                  const isPostponed = hear.status === 'postponed';
                  return (
                    <div key={hear.id} className="pt-3 first:pt-0 flex items-start gap-3">
                      <div className="bg-[#0B1F3A]/5 text-[#0B1F3A] p-2.5 rounded-lg flex flex-col items-center justify-center shrink-0 w-12 h-12">
                        <span className="text-[14px] font-bold font-mono leading-none">{hear.date.split("-")[2] || hear.date}</span>
                        <span className="text-[9px] font-semibold">{hear.date.split("-")[1] === '06' ? 'يونيو' : 'يوليو'}</span>
                      </div>
                      
                      <div className="space-y-1 flex-1">
                        <h6 className="font-bold text-slate-800 text-xs font-sans leading-snug line-clamp-1 hover:text-[#0B1F3A] cursor-pointer">
                          {hear.caseTitle}
                        </h6>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {hear.courtRoom}
                        </p>
                        <p className="text-[11px] text-slate-600 font-sans line-clamp-2 leading-normal">
                          {hear.purpose}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-slate-400" id="hearings-empty">
                  <Calendar size={32} className="mx-auto text-slate-200 mb-1" />
                  <p className="text-xs font-semibold">{isRtl ? 'رول الجلسات خالٍ تماماً.' : 'Clear court hearing day.'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Case Form layout */}
      {showCaseForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="case-form-modal">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-base flex items-center gap-2">
                <PlusCircle size={18} className="text-[#C8A24A]" />
                {editingCaseId 
                  ? (isRtl ? 'تعديل وتحديث ملف قضية قائمة' : 'Edit & Update Litigation File') 
                  : (isRtl ? 'فتح وتأسيس ملف قضية ساري' : 'Establish New Litigation File')}
              </h3>
              <button 
                onClick={() => {
                  setShowCaseForm(false);
                  setEditingCaseId(null);
                }}
                className="text-slate-300 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'اسم القضية / موضوع الخصومة عادلاً *' : 'Lawsuit / Litigation Subject *'}
                </label>
                <input
                  type="text"
                  required
                  value={caseTitle}
                  onChange={(e) => setCaseTitle(e.target.value)}
                  placeholder={isRtl ? 'مثلاً: دعوى فسخ عقد إيجار شقة سكينة وطرد' : 'e.g. Compensation claim against insurance company'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'اسم الموكل بالكامل *' : 'Client Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={isRtl ? 'أحمد نبيل العوضي' : 'John Doe'}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'رقم القضية بالجدول' : 'Primary Court Code / Number'}
                  </label>
                  <input
                    type="text"
                    value={caseNum}
                    onChange={(e) => setCaseNum(e.target.value)}
                    placeholder="مثال: 1245 لسنة 2026 مدني"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'المحكمة المختصة الدائرة بجمهورية مصر *' : 'Court Jurisdiction / Room *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={court}
                    onChange={(e) => setCourt(e.target.value)}
                    placeholder={isRtl ? 'محكمة شمال القاهرة الابتدائية' : 'Cairo South Court'}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'نوع الدعوى بالتصنيف' : 'Litigation Category'}
                  </label>
                  <input
                    type="text"
                    value={caseType}
                    onChange={(e) => setCaseType(e.target.value)}
                    placeholder="شخصي / أعمال / إيجارات"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'درجة التقاضي الحالية *' : 'Litigation Active Stage *'}
                  </label>
                  <select
                    value={caseStage}
                    onChange={(e) => setCaseStage(e.target.value as Case['stage'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  >
                    <option value="تحقيق">{isRtl ? 'تحقيق / نيابة' : 'Investigation'}</option>
                    <option value="ابتدائية">{isRtl ? 'ابتدائية كلي وجزئي' : 'Primary Court'}</option>
                    <option value="استئناف">{isRtl ? 'استئناف عالي' : 'Appeal Court'}</option>
                    <option value="نقض">{isRtl ? 'محكمة النقض العليا' : 'Supreme Cassation'}</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'تاريخ أول أو أقرب جلسة' : 'First Scheduled hearing date'}
                  </label>
                  <input
                    type="date"
                    value={nextHearingDate}
                    onChange={(e) => setNextHearingDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'إجمالي الأتعاب المقدرة بالاتفاق (جنيه)' : 'Total Retainers contracted (EGP)'}
                  </label>
                  <input
                    type="number"
                    value={fees}
                    onChange={(e) => setFees(e.target.value)}
                    placeholder="15000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'الرسوم والمصاريف المسددة للمحاكم' : 'Pre-paid Court Expenses (EGP)'}
                  </label>
                  <input
                    type="number"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    placeholder="1200"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'ملاحظات وتفاصيل الدفوع والطلبات القضائية' : 'Case Defense Strategy & Memo details'}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder={isRtl ? 'مثل: سحب المستندات، الدفع بانتفاء الركن المادي للجريمة...' : 'Add core lawsuit pleadings strategy notes...'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowCaseForm(false);
                    setEditingCaseId(null);
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  {isRtl ? 'تراجع' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  {editingCaseId 
                    ? (isRtl ? 'حفظ التعديلات' : 'Save Changes') 
                    : (isRtl ? 'تسجيل الملف' : 'Authorize File')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Hearing Schedule Form layout */}
      {showHearingForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="hearing-form-modal">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Calendar size={18} className="text-[#C8A24A]" />
                {isRtl ? 'إدراج وجدولة موعد مواجهة قضائية جديدة' : 'Schedule Court Agenda Hearing'}
              </h3>
              <button 
                onClick={() => setShowHearingForm(false)}
                className="text-slate-300 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateHearing} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'اختر القضية المعنية بالدعوى *' : 'Selected Target Case *'}
                </label>
                <select
                  required
                  value={targetCaseId}
                  onChange={(e) => setTargetCaseId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                >
                  <option value="">{isRtl ? '-- اختر ملف قضية لتسجيل الجلسة --' : '-- Choose Lawsuit File --'}</option>
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.number || 'رقم فرعي'}] {c.title} ({c.clientName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'تاريخ انعقاد الجلسة المعتمد من المحكمة *' : 'Agended Trial Date *'}
                </label>
                <input
                  type="date"
                  required
                  value={hearingDate}
                  onChange={(e) => setHearingDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'اسم القاعة ومقر مجمع المحاكم *' : 'Courtroom name / building *'}
                </label>
                <input
                  type="text"
                  required
                  value={hearingRoom}
                  onChange={(e) => setHearingRoom(e.target.value)}
                  placeholder={isRtl ? 'القاعة رقم 9 بالدور الرابع بمجمع محاكم العباسية' : 'Room 9, 4th floor Abbaseya court house'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'الهدف الفعلي من عقد الجلسة وطلبات الدفاع' : 'Purpose / strategic objective for this date'}
                </label>
                <textarea
                  value={hearingPurpose}
                  onChange={(e) => setHearingPurpose(e.target.value)}
                  rows={3}
                  placeholder={isRtl ? 'مثل: سماع الشهود، ورود اللجان الفنية وتقديم مستندات التنازل بالشهر العقاري...' : 'e.g. submit administrative files, summon expert witnesses...'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowHearingForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  {isRtl ? 'تراجع' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  {isRtl ? 'جدولة وإدراج الرول' : 'Commit Agenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {printCaseItem && (
        <PrintCaseModal 
          caseItem={printCaseItem}
          isRtl={isRtl}
          onClose={() => setPrintCaseItem(null)}
        />
      )}

      {caseToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 font-sans text-right" id="delete-case-modal">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="font-bold text-slate-900 text-base mb-2">
              {isRtl ? 'تأكيد حذف ملف القضية' : 'Confirm Case File Deletion'}
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {isRtl 
                ? `هل أنت متأكد من رغبتك في حذف ملف القضية "${caseToDelete.title}" نهائياً من سجلات بوابة روافد؟ لا يمكن استرجاع هذا الملف بعد الحذف.` 
                : `Are you sure you want to permanently delete case file "${caseToDelete.title}" from Rawafed records? This action cannot be undone.`}
            </p>
            <div className="flex justify-end gap-3 font-semibold select-none">
              <button
                onClick={() => setCaseToDelete(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg text-xs cursor-pointer"
              >
                {isRtl ? 'الغاء' : 'Cancel'}
              </button>
              <button
                onClick={confirmDeleteCase}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs shadow-sm cursor-pointer"
              >
                {isRtl ? 'حذف نهائي' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
