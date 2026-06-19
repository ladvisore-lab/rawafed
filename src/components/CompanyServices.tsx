/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  FileLock, 
  Coins, 
  Users, 
  Map, 
  ChevronRight, 
  HelpCircle,
  Hash,
  Activity,
  Award
} from 'lucide-react';

interface CompanyServicesProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
}

interface Shareholder {
  name: string;
  nationalId: string;
  sharesPercentage: number;
}

export default function CompanyServices({ isRtl, onAddLog }: CompanyServicesProps) {
  const [activeStep, setActiveStep] = useState(1);
  
  // Incorporation Parameters configuration
  const [companyType, setCompanyType] = useState('ذات مسؤولية محدودة');
  const [proposedName, setProposedName] = useState('');
  const [capitalAmount, setCapitalAmount] = useState('50000');
  const [governorate, setGovernorate] = useState('القاهرة');
  const [headquarters, setHeadquarters] = useState('');

  // Shareholders registration
  const [shareholders, setShareholders] = useState<Shareholder[]>([
    { name: 'منى عبد اللطيف الشافعي', nationalId: '29810120102547', sharesPercentage: 60 },
    { name: 'طارق هشام البدوي', nationalId: '29505240103698', sharesPercentage: 40 }
  ]);
  const [newShareholderName, setNewShareholderName] = useState('');
  const [newShareholderId, setNewShareholderId] = useState('');
  const [newShareholderShares, setNewShareholderShares] = useState('');

  // Milestone stages simulation
  const [isFormed, setIsFormed] = useState(false);

  const handleAddShareholder = () => {
    if (!newShareholderName || !newShareholderId) return;
    const shareNum = Number(newShareholderShares) || 0;
    
    // Check total sum limits
    const currentSum = shareholders.reduce((acc, curr) => acc + curr.sharesPercentage, 0);
    if (currentSum + shareNum > 100) {
      alert(isRtl ? 'عذراً، إجمالي نسب الشركاء لا يمكن أن يتخطى 100%' : 'Sorry, total shareholder percentage cannot exceed 100%');
      return;
    }

    setShareholders([
      ...shareholders,
      { name: newShareholderName, nationalId: newShareholderId, sharesPercentage: shareNum }
    ]);
    
    setNewShareholderName('');
    setNewShareholderId('');
    setNewShareholderShares('');
  };

  const handleRemoveShareholder = (idx: number) => {
    setShareholders(shareholders.filter((_, i) => i !== idx));
  };

  const currentTotalShare = shareholders.reduce((sum, s) => sum + s.sharesPercentage, 0);

  const handleSimulateIncorporation = () => {
    if (!proposedName.trim()) {
      alert(isRtl ? 'يرجى ملء الاسم المقترح للشركة قبل الاستمرار' : 'Fill Proposed Company Name first');
      return;
    }
    if (currentTotalShare !== 100) {
      alert(isRtl ? 'للتأسيس الصحيح، يجب أن تكون حصيلة الأسهم لجميع الشركاء مساوية لـ 100% تماماً.' : 'Share ratios must equal exactly 100%');
      return;
    }

    setIsFormed(true);
    if (onAddLog) {
      onAddLog(`Corporate setup initialized for: "${proposedName} (${companyType})" with capitalization: EGP ${capitalAmount}`);
    }
  };

  const handleResetWizard = () => {
    setIsFormed(false);
    setActiveStep(1);
    setProposedName('');
    setShareholders([
      { name: 'منى عبد اللطيف الشافعي', nationalId: '29810120102547', sharesPercentage: 60 },
      { name: 'طارق هشام البدوي', nationalId: '29505240103698', sharesPercentage: 40 }
    ]);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-md p-6" id="company-services-module">
      
      {/* Title */}
      <div className="border-b border-slate-150 pb-4 mb-6">
        <h4 className="font-bold text-slate-900 text-sm font-sans flex items-center gap-2">
          <Building2 size={18} className="text-[#0B1F3A]" />
          {isRtl ? 'مركز تأسيس الشركات الذكي ورقمنة التراخيص' : 'Smart GAFI Company Formation wizard'}
        </h4>
        <p className="text-xs text-slate-400 font-sans mt-0.5">
          {isRtl ? 'بوابة تأسيس متكاملة لصياغة عقود تأسيس الشركات ذات المسؤولية المحدودة والمنشأة الفردية بهيئة الاستثمار المصرية.' : 'Set up corporate entities, index shareholders list, and track licensing steps.'}
        </p>
      </div>

      {!isFormed ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="wizard-view">
          
          {/* Form parameters Column */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Steps Headings indicators */}
            <div className="flex justify-between items-center text-xs text-slate-400 font-sans border-b border-b-slate-100 pb-2">
              <span className={`pb-1 border-b-2 font-bold cursor-pointer ${activeStep === 1 ? 'border-[#C8A24A] text-[#0B1F3A]' : 'border-transparent'}`} onClick={() => setActiveStep(1)}>
                1. {isRtl ? 'هيكل الكيان والرأسمال' : 'Entity Scale'}
              </span>
              <span className={`pb-1 border-b-2 font-bold cursor-pointer ${activeStep === 2 ? 'border-[#C8A24A] text-[#0B1F3A]' : 'border-transparent'}`} onClick={() => setActiveStep(2)}>
                2. {isRtl ? 'جدول الشركاء والمؤسسين' : 'Shareholder Registry'}
              </span>
              <span className={`pb-1 border-b-2 font-bold cursor-pointer ${activeStep === 3 ? 'border-[#C8A24A] text-[#0B1F3A]' : 'border-transparent'}`} onClick={() => setActiveStep(3)}>
                3. {isRtl ? 'التحقق والمستندات المطلوبة' : 'Verification Document'}
              </span>
            </div>

            {/* STEP 1: ENTITY CLASSIFICATION */}
            {activeStep === 1 && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {isRtl ? 'شكل الشركة القانوني *' : 'Legal Company Form *'}
                    </label>
                    <select
                      value={companyType}
                      onChange={(e) => setCompanyType(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                    >
                      <option value="ذات مسؤولية محدودة">{isRtl ? 'شركة ذات مسؤولية محدودة (ش.م.م)' : 'Limited Liability Company (LLC)'}</option>
                      <option value="شركة الشخص الواحد">{isRtl ? 'شركة الشخص الواحد (ش.و.م)' : 'One Person Company (OPC)'}</option>
                      <option value="شركة مساهمة">{isRtl ? 'شركة مساهمة مصرية (ش.م.م)' : 'Joint Stock Company (JSC)'}</option>
                      <option value="شركة تضامن">{isRtl ? 'شركة تضامن أشخاص' : 'General Partnership'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {isRtl ? 'رأس المال المبدئي المقدر (بالجنيه المصري) *' : 'Proposed Capitalization (EGP) *'}
                    </label>
                    <input
                      type="number"
                      value={capitalAmount}
                      onChange={(e) => setCapitalAmount(e.target.value)}
                      placeholder="50000"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {isRtl ? 'الاسم التجاري المقترح بالعربي *' : 'Proposed Business Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={proposedName}
                      onChange={(e) => setProposedName(e.target.value)}
                      placeholder={isRtl ? 'روافد للتجارة والتوكيلات القانونية' : 'Rawafed Trading Co.'}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {isRtl ? 'مقر الشركة وعنوان المراسلات' : 'Headquarters Governorate'}
                    </label>
                    <input
                      type="text"
                      value={headquarters}
                      onChange={(e) => setHeadquarters(e.target.value)}
                      placeholder={isRtl ? 'الدور الخامس ببرج النيل الإداري، المعادي، القاهرة' : 'Maadi Administrative Office Tower, Cairo'}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl space-y-1 border border-slate-100/50">
                  <span className="text-[10px] uppercase font-bold text-[#C8A24A]">{isRtl ? 'نصيحة هيئة الاستثمار:' : 'Investment Authority Guidance:'}</span>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    {isRtl ? 'وفقاً لتعديلات الهيئة العامة للاستثمار والمناطق الحرة، يجوز التأسيس بدون قيد وجوب حد أدنى لرأس المال في حالة منشآت الشخص الواحد طالما لم تدخل الكيان قطاعات التأمين والبنوك.' : 'Under GAFI legal adjustments, OPC (One-Person company) entities can register with minimal nominal values.'}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => setActiveStep(2)}
                    className="bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-semibold px-5 py-2.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <span>{isRtl ? 'المتابعة وتوثيق الشركاء' : 'Continue Shareholders'}</span>
                    <ChevronRight size={14} className={`${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: SHAREHOLDERS FORM */}
            {activeStep === 2 && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#0B1F3A] block">{isRtl ? 'تسجيل شريك جديد بالمحاصة:' : 'Register New partner shares:'}</span>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 items-end">
                    <div className="md:col-span-2">
                      <input 
                        type="text" 
                        value={newShareholderName}
                        onChange={(e) => setNewShareholderName(e.target.value)}
                        placeholder={isRtl ? 'اسم الشريك الثلاثي' : 'Shareholder Name'}
                        className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <input 
                        type="text" 
                        value={newShareholderId}
                        onChange={(e) => setNewShareholderId(e.target.value)}
                        placeholder={isRtl ? 'الرقم القومي (14 رقم)' : 'National ID'}
                        className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <input 
                        type="number" 
                        value={newShareholderShares}
                        onChange={(e) => setNewShareholderShares(e.target.value)}
                        placeholder={isRtl ? 'النسبة (%)' : 'Percentage (%)'}
                        className="w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded text-xs text-slate-800"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleAddShareholder}
                    type="button" 
                    className="mt-2 bg-[#0B1F3A] text-white hover:bg-[#C8A24A] text-[10px] font-bold px-3 py-2 rounded flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus size={12} />
                    <span>{isRtl ? 'تسجيل وإدراج الشريك بجدول التأسيس' : 'Insert Partner Column'}</span>
                  </button>
                </div>

                <div className="border border-slate-100 rounded-xl overflow-hidden mt-4">
                  <table className="w-full text-xs text-slate-700 font-sans">
                    <thead className="bg-slate-100 text-[#0B1F3A]">
                      <tr>
                        <th className="px-4 py-3 text-right">{isRtl ? 'اسم المؤسس / الشريك' : 'Partner Name'}</th>
                        <th className="px-4 py-3 text-right">{isRtl ? 'الرقم القومي / جواز السفر' : 'ID Passport'}</th>
                        <th className="px-4 py-3 text-center">{isRtl ? 'الحصة والأرباح' : 'Shares Percentage'}</th>
                        <th className="px-4 py-3 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150">
                      {shareholders.map((sh, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-semibold">{sh.name}</td>
                          <td className="px-4 py-3 font-mono text-slate-400">{sh.nationalId}</td>
                          <td className="px-4 py-3 text-center font-bold text-slate-800">{sh.sharesPercentage}%</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleRemoveShareholder(idx)}
                              className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 cursor-pointer"
                              title={isRtl ? 'حذف الشرك' : 'Remove partner'}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Progress bar and total indicators */}
                <div className="flex items-center justify-between text-xs py-2 bg-slate-50 px-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{isRtl ? 'مجموع قيمة الأسهم المنظورة:' : 'Aggregated Shares:'}</span>
                    <span className={`font-mono font-bold ${currentTotalShare === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {currentTotalShare}%
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {isRtl ? 'يجب أن تعادل المساهمات 100% لتأكيد الحيازة.' : 'Registry requires exactly 100%.'}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setActiveStep(1)}
                    className="text-xs text-slate-500 hover:text-[#0B1F3A] font-semibold cursor-pointer"
                  >
                    {isRtl ? 'الرجوع للخلف' : 'Back'}
                  </button>

                  <button
                    onClick={() => setActiveStep(3)}
                    disabled={currentTotalShare !== 100}
                    className="bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-semibold px-5 py-2.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <span>{isRtl ? 'ثالثاً: مراجعة المرفقات والتأسيس المبدئي' : 'Continue Documents'}</span>
                    <ChevronRight size={14} className={`${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: SUBMIT / FILE CHECK */}
            {activeStep === 3 && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <span className="text-xs font-bold text-slate-800 block">{isRtl ? 'الأوراق الثبوتية الإلزامية المطلوبة لهيئة الاستثمار في مصر:' : 'Mandatory Document Packets Checklist:'}</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-slate-600">
                  <div className="p-3 border border-slate-100 bg-slate-50 rounded-lg flex gap-3 items-start">
                    <CheckCircle2 size={16} className="text-[#C8A24A] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-800">{isRtl ? 'شهادة عدم التباس الاسم التجاري' : 'Business Name reservation certificate'}</strong>
                      {isRtl ? 'يتم استصدارها إلكترونياً وتوثيقها بمقر الهيئة بالمعادي أو هيئة الاستثمار.' : 'Issued via GAFI gateway portal.'}
                    </div>
                  </div>

                  <div className="p-3 border border-slate-100 bg-slate-50 rounded-lg flex gap-3 items-start">
                    <CheckCircle2 size={16} className="text-[#C8A24A] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-800">{isRtl ? 'صورة توكيلات الشركاء بالتأسيس' : 'Shareholder legal representation POAs'}</strong>
                      {isRtl ? 'في حال عدم حضور جميع الشركاء بشخصهم، يلزم توافر توكيل رسمي عام لتأسيس الشركات.' : 'Required if partners absent.'}
                    </div>
                  </div>

                  <div className="p-3 border border-slate-100 bg-slate-50 rounded-lg flex gap-3 items-start">
                    <CheckCircle2 size={16} className="text-[#C8A24A] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-800">{isRtl ? 'إقرار مراقب الحسابات للشركة' : 'Auditor compliance certification'}</strong>
                      {isRtl ? 'تفويض محاسب قانوني مقيد بدفتر المراجعين كمدقق مالي لحساب موازنات الشركة.' : 'Indexed auditing advisor assignment form.'}
                    </div>
                  </div>

                  <div className="p-3 border border-slate-100 bg-slate-50 rounded-lg flex gap-3 items-start">
                    <CheckCircle2 size={16} className="text-[#C8A24A] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-800">{isRtl ? 'سند حيازة مقر الشركة الهجين' : 'Corporate headquarters lease copy'}</strong>
                      {isRtl ? 'عقد إيجار مثبت التاريخ عقارياً أو إشهار ملكية كائن بالجمهورية.' : 'Notarized lease agreement or property deeds.'}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-8 border-t border-slate-100">
                  <button
                    onClick={() => setActiveStep(2)}
                    className="text-xs text-slate-500 hover:text-[#0B1F3A] font-semibold cursor-pointer"
                  >
                    {isRtl ? 'الرجوع للخلف' : 'Back'}
                  </button>

                  <button
                    onClick={handleSimulateIncorporation}
                    className="bg-emerald-600 hover:bg-[#0B1F3A] text-white text-xs font-bold px-6 py-3 rounded-lg flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <CheckCircle2 size={15} />
                    <span>{isRtl ? 'تأسيس وبدء استصدار العقد التأسيسي' : 'Confirm & Form Corporate'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column guides */}
          <div className="lg:col-span-4 bg-slate-50 p-5 rounded-xl border border-slate-150 space-y-4">
            <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider">{isRtl ? 'تتبع خطوات التأسيس الفعلي' : 'Incorporate Sequence Map'}</h5>
            
            <div className="space-y-3.5 relative">
              <div className="flex gap-2 text-xs">
                <span className="w-5 h-5 rounded-full bg-[#0B1F3A] text-[#C8A24A] flex items-center justify-center font-bold text-[10px] shrink-0 font-mono">1</span>
                <div>
                  <strong className="block text-slate-700">{isRtl ? 'حجز الاسم التجاري' : 'Name Reservation'}</strong>
                  <span className="text-[10px] text-slate-400">{isRtl ? 'تلافي أسماء مكررة بالهيئة العامة.' : 'GAFI database search checks.'}</span>
                </div>
              </div>

              <div className="flex gap-2 text-xs">
                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[10px] shrink-0 font-mono">2</span>
                <div>
                  <strong className="block text-slate-500">{isRtl ? 'سداد رأس المال وتأسيس الحساب' : 'Deposit Capital'}</strong>
                  <span className="text-[10px] text-slate-400">{isRtl ? 'الحصول على شهادة بنكية معتمدة.' : 'Bank capital certificate.'}</span>
                </div>
              </div>

              <div className="flex gap-2 text-xs">
                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[10px] shrink-0 font-mono">3</span>
                <div>
                  <strong className="block text-slate-500">{isRtl ? 'توقيع عقد التأسيس بنقابة المحامين' : 'Syndicate endorsement'}</strong>
                  <span className="text-[10px] text-slate-450">{isRtl ? 'إجازة قانونية وتصديق نقابي.' : 'Attestation stamp.'}</span>
                </div>
              </div>

              <div className="flex gap-2 text-xs">
                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[10px] shrink-0 font-mono">4</span>
                <div>
                  <strong className="block text-slate-500">{isRtl ? 'استخراج القيد بالسجل التجاري والبطاقة الضريبية' : 'Tax & Commercial Register'}</strong>
                  <span className="text-[10px] text-slate-400">{isRtl ? 'الدعاية وبدء الأعمال التجارية.' : 'Ready for business transactions.'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* FINISHED / INCORPORATED SCREEN (Real-time tracking of milestones) */
        <div className="text-center py-12 max-w-xl mx-auto space-y-6 animate-in fade-in zoom-in duration-300" id="incorporating-status">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100 shadow-inner">
            <CheckCircle2 size={32} />
          </div>

          <div className="space-y-1">
            <h5 className="font-bold text-slate-900 text-base">{isRtl ? 'مرحباً بشركتكم الجديدة! جاري البدء بالتأسيس' : 'Your Company is being Formed!'}</h5>
            <p className="text-xs text-slate-500">
              {isRtl ? 'تم صياغة البنود الأولية لشركتكم وبدء الفحص بهيئة الاستثمار المصرية:' : 'Initial parameters dispatched to GAFI Investment database check-ups:'}
            </p>
            <div className="bg-slate-50 border border-slate-100 rounded p-3 text-xs font-semibold inline-block text-slate-700 font-sans mt-2">
              {proposedName} ({companyType})
            </div>
          </div>

          {/* Interactive Milestones board */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs font-sans text-slate-600">
            <div className="space-y-1 text-center bg-slate-50 p-3 rounded">
              <span className="block text-[10px] font-bold text-slate-400">STAGE 1</span>
              <strong className="text-emerald-600 text-[11px] block">{isRtl ? 'تم الحجز مقلوباً' : 'Approved'}</strong>
              <span className="text-[10px] text-slate-500">{isRtl ? 'الاسم التجاري' : 'Name Reserved'}</span>
            </div>

            <div className="space-y-1 text-center bg-slate-50 p-3 rounded">
              <span className="block text-[10px] font-bold text-slate-400">STAGE 2</span>
              <strong className="text-[#C8A24A] text-[11px] block animate-pulse">{isRtl ? 'مستند قير المراجعة' : 'In Review'}</strong>
              <span className="text-[10px] text-slate-500">{isRtl ? 'العقد التأسيسي' : 'Articles Draft'}</span>
            </div>

            <div className="space-y-1 text-center bg-slate-100/50 p-3 rounded opacity-60">
              <span className="block text-[10px] font-bold text-slate-400">STAGE 3</span>
              <strong className="text-slate-400 text-[11px] block">{isRtl ? 'ينتظر سداد الأتعاب' : 'Pending Fee'}</strong>
              <span className="text-[10px] text-slate-500">{isRtl ? 'القيد بالسند المالي' : 'Capital Deposited'}</span>
            </div>

            <div className="space-y-1 text-center bg-slate-150 p-3 rounded opacity-40">
              <span className="block text-[10px] font-bold text-slate-400">STAGE 4</span>
              <strong className="text-slate-400 text-[11px] block">{isRtl ? 'متوقف مؤقتاً' : 'Locked'}</strong>
              <span className="text-[10px] text-slate-500">{isRtl ? 'السجل والدرع الضريبي' : 'Commercial license'}</span>
            </div>
          </div>

          <div className="flex justify-center gap-3 pt-4">
            <button
              onClick={handleResetWizard}
              className="text-xs bg-slate-100 hover:bg-[#0B1F3A] text-slate-700 hover:text-white font-bold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              {isRtl ? 'تأسيس شركة جديدة أخرى' : 'Form Another LLC'}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
