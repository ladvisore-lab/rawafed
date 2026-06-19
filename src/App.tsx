/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Scale, 
  Bot, 
  BookOpen, 
  FileText, 
  Layers, 
  Building2, 
  UserCheck, 
  Globe, 
  ShieldAlert, 
  Sparkles, 
  Terminal, 
  HelpCircle,
  Bell,
  Menu,
  ChevronRight,
  User,
  ExternalLink,
  Info,
  ChevronDown,
  Folder
} from 'lucide-react';

// Import our custom modular modules
import AIAssistant from './components/AIAssistant';
import LegalLibrary from './components/LegalLibrary';
import DocGenerator from './components/DocGenerator';
import CaseManagement from './components/CaseManagement';
import ClientPortal from './components/ClientPortal';
import CompanyServices from './components/CompanyServices';
import GoogleDriveHub from './components/GoogleDriveHub';

export default function App() {
  const [isRtl, setIsRtl] = useState(true);
  const [activeTab, setActiveTab] = useState<'assistant' | 'library' | 'generator' | 'cases' | 'portal' | 'corporate' | 'drive'>('assistant');
  const [userRole, setUserRole] = useState<'lawyer' | 'client' | 'guest'>('lawyer');
  const [showLogs, setShowLogs] = useState(false);
  const [actionLogs, setActionLogs] = useState<string[]>([
    'تم الاتصال بنجاح بخوادم روافد القانونية.',
    'تمت تهيئة نصوص القانون المدني وقانون العمل اليدوي.',
    'تثبيت قواعد محاكاة الذكاء الاصطناعي بنجاح.'
  ]);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  // States to pass imported document from Google Drive to Client Portal
  const [importedText, setImportedText] = useState('');
  const [importedName, setImportedName] = useState('');

  const handleSelectForReview = (content: string, fileName: string) => {
    setImportedText(content);
    setImportedName(fileName);
    setActiveTab('portal'); // Swap view to Portal
    addActionLog(isRtl 
      ? `تم استيراد المستند "${fileName}" من قوقل درايف. جاري التوجيه للفاحص الذكي...` 
      : `Imported "${fileName}" from Google Drive. Swapped viewport to AI Auditor.`
    );
  };

  // Quick helper to append a log action for user visualization
  const addActionLog = (logText: string) => {
    const time = new Date().toLocaleTimeString();
    setActionLogs(prev => [`[${time}] ${logText}`, ...prev]);
  };

  // UI translations object
  const t = {
    brandName: isRtl ? 'روافد' : 'Rawafed',
    slogan: isRtl ? 'المنصة القانونية الرقمية المتكاملة بالذكاء الاصطناعي' : 'Modern AI-First Premium Legal SaaS Platform',
    roleLawyer: isRtl ? 'بصفة محامي ممارس' : 'Role: Senior Lawyer',
    roleClient: isRtl ? 'بصفة موكل / منشأة' : 'Role: Corporate Client',
    roleGuest: isRtl ? 'بصفة زائر عام' : 'Role: Guest view',
    logConsole: isRtl ? 'سجل العمليات والشبكة' : 'System Logs & API Network activity',
    clearLogs: isRtl ? 'مسح السجلات' : 'Clear',
    
    // Tabs translations
    tabAssistant: isRtl ? 'المستشار القانوني الذكي' : 'AI Assistant',
    tabLibrary: isRtl ? 'موسوعة التشريعات والقوانين' : 'Egypt Legal Library',
    tabGenerator: isRtl ? 'الصياغة الآلية للعقود' : 'Document Generator',
    tabCases: isRtl ? 'إدارة القضايا واللوائح' : 'Lawyer Case ERP',
    tabPortal: isRtl ? 'بوابة الموكل وفاحص الثغرات' : 'Client Portal & Audit',
    tabCorporate: isRtl ? 'مركز تأسيس الشركات' : 'Corporate Hub',
    tabDrive: isRtl ? 'ملفات قوقل درايف السحابية' : 'Google Drive Suite',

    welcomeHeader: isRtl 
      ? 'أهلاً بك في روافد الرقمية' 
      : 'Welcome to Rawafed Legal Desk',
    welcomeSub: isRtl 
      ? 'بوابتك المتخصصة لرقمنة الصياغة، دراسة الأحكام القضائية، وتقييم مخاطر التعاقدات بجمهورية مصر العربية.' 
      : 'Your authoritative corporate gateway to draft contracts, evaluate rulings, and assess agreement vulnerabilities.'
  };

  const handleToggleLang = () => {
    setIsRtl(!isRtl);
    addActionLog(isRtl ? 'System language changed to English LTR' : 'تم تغيير لغة النظام للعربية وبسط RTL');
  };

  return (
    <div 
      className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans transition-all duration-300"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Top Professional Corporate Banner Alert */}
      <div className="bg-[#0B1F3A] text-white border-b border-[#C8A24A]/20 px-6 py-2.5 text-xs flex items-center justify-between font-sans">
        <div className="flex items-center gap-2">
          <span className="bg-[#C8A24A] text-slate-900 px-2 py-0.5 rounded-sm font-bold uppercase tracking-wider text-[10px]">
            {isRtl ? 'تحديث نشط' : 'SYSTEM STATUS'}
          </span>
          <span className="text-slate-200">
            {isRtl ? 'تم تحديث قواعد فقه القضاء والشركة واللوائح لعام 2026 طبقاً لقضاء النقض.' : 'All GAFI, employment codes, and LLC structures matching 2026 reforms.'}
          </span>
        </div>

        <button 
          onClick={handleToggleLang}
          className="text-slate-300 hover:text-[#C8A24A] font-bold flex items-center gap-1 cursor-pointer"
        >
          <Globe size={13} className="text-[#C8A24A]" />
          <span>{isRtl ? 'English LTR' : 'العربية RTL'}</span>
        </button>
      </div>

      {/* Main Luxury Header Navigation */}
      <header className="sticky top-0 bg-white border-b border-slate-100 shadow-xs z-40 px-6 py-4 flex items-center justify-between" id="app-nav-header">
        
        {/* Brand logo */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#0B1F3A] text-white rounded-lg shadow-md border border-[#C8A24A]/30">
            <Scale size={24} className="text-[#C8A24A]" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-[#0B1F3A] leading-none flex items-center gap-1">
              <span>{t.brandName}</span>
              <span className="text-xs font-bold text-[#C8A24A] border border-[#C8A24A] px-1 py-0.2 rounded mt-1">
                {isRtl ? 'صاس' : 'SaaS'}
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">
              {t.slogan}
            </p>
          </div>
        </div>

        {/* Global tab navigation controllers */}
        <nav className="hidden lg:flex items-center gap-1.5" id="header-tabs-nav">
          <button
            onClick={() => setActiveTab('assistant')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'assistant' 
                ? 'bg-[#0B1F3A] text-white shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <Bot size={15} className="text-[#C8A24A]" />
            <span>{t.tabAssistant}</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'library' 
                ? 'bg-[#0B1F3A] text-white shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <BookOpen size={15} className="text-[#C8A24A]" />
            <span>{t.tabLibrary}</span>
          </button>

          <button
            onClick={() => setActiveTab('generator')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'generator' 
                ? 'bg-[#0B1F3A] text-white shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <FileText size={15} className="text-[#C8A24A]" />
            <span>{t.tabGenerator}</span>
          </button>

          <button
            onClick={() => setActiveTab('cases')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'cases' 
                ? 'bg-[#0B1F3A] text-white shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <Layers size={15} className="text-[#C8A24A]" />
            <span>{t.tabCases}</span>
          </button>

          <button
            onClick={() => setActiveTab('portal')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'portal' 
                ? 'bg-[#0B1F3A] text-white shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <UserCheck size={15} className="text-[#C8A24A]" />
            <span>{t.tabPortal}</span>
          </button>

          <button
            onClick={() => setActiveTab('corporate')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'corporate' 
                ? 'bg-[#0B1F3A] text-white shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <Building2 size={15} className="text-[#C8A24A]" />
            <span>{t.tabCorporate}</span>
          </button>

          <button
            onClick={() => setActiveTab('drive')}
            className={`text-xs font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'drive' 
                ? 'bg-[#0B1F3A] text-[#C8A24A] shadow-xs' 
                : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <Folder size={15} className="text-[#C8A24A]" />
            <span>{t.tabDrive}</span>
          </button>
        </nav>

        {/* Action controls & Sandbox Switcher */}
        <div className="flex items-center gap-3">
          
          <button
            onClick={() => { setShowLogs(!showLogs); addActionLog(showLogs ? 'Logs console hidden' : 'Expanded backend debug log viewer'); }}
            className={`text-[11px] font-bold p-2 px-3 rounded-lg flex items-center gap-1.5 transition-colors border cursor-pointer ${showLogs ? 'bg-[#C8A24A]/20 text-[#0B1F3A] border-[#C8A24A]/40' : 'bg-white text-slate-500 hover:bg-slate-100 border-slate-100'}`}
          >
            <Terminal size={14} />
            <span className="hidden sm:inline">{isRtl ? 'سجل العمليات' : 'Telemetry logs'}</span>
          </button>

          {/* Role selection dropdown simulator to sandbox user flows */}
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="text-xs bg-slate-900 text-white hover:bg-slate-800 p-2.5 px-4 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <UserCheck size={14} className="text-[#C8A24A]" />
              <span className="hidden sm:inline">
                {userRole === 'lawyer' ? t.roleLawyer : userRole === 'client' ? t.roleClient : t.roleGuest}
              </span>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {showRoleDropdown && (
              <div className={`absolute top-full mt-1.5 bg-white border border-slate-150 rounded-xl shadow-lg w-52 py-2 overflow-hidden text-xs z-50 ${isRtl ? 'left-0' : 'right-0'}`}>
                <div className="px-4.5 py-1.5 border-b border-slate-100 font-bold text-[#C8A24A] block bg-slate-50/50">
                  {isRtl ? 'تبديل واجهة المحاكاة' : 'Simulator Role Sandboxing'}
                </div>
                
                <button
                  onClick={() => { setUserRole('lawyer'); setShowRoleDropdown(false); addActionLog('Role switched to practicing Lawyer CRM Dashboard'); }}
                  className={`w-full text-right px-4.5 py-2.5 hover:bg-slate-50 flex items-center justify-between text-slate-700 cursor-pointer text-xs font-semibold ${userRole === 'lawyer' ? 'text-[#0B1F3A] font-bold bg-slate-100/30' : ''}`}
                >
                  <span>{isRtl ? 'لوحة المحامي العام ممارس' : 'Practicing Attorney View'}</span>
                  {userRole === 'lawyer' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                </button>

                <button
                  onClick={() => { setUserRole('client'); setShowRoleDropdown(false); addActionLog('Swapped client-hub view: AI custom risk assessment mode initiated'); }}
                  className={`w-full text-right px-4.5 py-2.5 hover:bg-slate-50 flex items-center justify-between text-slate-700 cursor-pointer text-xs font-semibold ${userRole === 'client' ? 'text-[#0B1F3A] font-bold bg-slate-100/30' : ''}`}
                >
                  <span>{isRtl ? 'الموكل وبوابة العقود' : 'Client Contract Reviewer'}</span>
                  {userRole === 'client' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                </button>

                <button
                  onClick={() => { setUserRole('guest'); setShowRoleDropdown(false); addActionLog('Initiated standard guest consulting role'); }}
                  className={`w-full text-right px-4.5 py-2.5 hover:bg-slate-50 flex items-center justify-between text-slate-700 cursor-pointer text-xs font-semibold ${userRole === 'guest' ? 'text-[#0B1F3A] font-bold bg-slate-100/30' : ''}`}
                >
                  <span>{isRtl ? 'زائر عام / استشارة مجانية' : 'General Visitor View'}</span>
                  {userRole === 'guest' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Hero Welcome banner section */}
      <section className="bg-[#0B1F3A] text-white py-12 px-6 relative overflow-hidden shrink-0 border-b border-[#C8A24A]/25">
        {/* Abstract background gradient accents */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#C8A24A]/5 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-slate-800/20 rounded-full filter blur-3xl" />
        
        <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
          <span className="inline-flex items-center gap-1.5 bg-[#C8A24A]/10 text-[#C8A24A] border border-[#C8A24A]/25 px-4.5 py-1.5 rounded-full text-xs font-bold leading-none uppercase">
            <Sparkles size={13} className="animate-spin duration-3000" />
            {isRtl ? 'الجيل الجديد من الخدمات القانونية الرقمية' : 'Next-Generation Legal Intelligence Platform'}
          </span>
          
          <h2 className="text-3xl sm:text-4xl font-extrabold font-sans text-white tracking-tight leading-tight">
            {t.welcomeHeader}
          </h2>
          
          <p className="text-[#a2b6d1] font-sans text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            {t.welcomeSub}
          </p>
        </div>
      </section>

      {/* App Mobile quick navigation helper */}
      <div className="bg-white border-b border-slate-100 p-3 lg:hidden overflow-x-auto flex gap-1.5 shrink-0" id="mobile-tabs-scroll">
        <button
          onClick={() => setActiveTab('assistant')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'assistant' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabAssistant}
        </button>
        <button
          onClick={() => setActiveTab('library')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'library' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabLibrary}
        </button>
        <button
          onClick={() => setActiveTab('generator')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'generator' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabGenerator}
        </button>
        <button
          onClick={() => setActiveTab('cases')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'cases' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabCases}
        </button>
        <button
          onClick={() => setActiveTab('portal')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'portal' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabPortal}
        </button>
        <button
          onClick={() => setActiveTab('corporate')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'corporate' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabCorporate}
        </button>
        <button
          onClick={() => setActiveTab('drive')}
          className={`text-[11px] font-bold px-3 py-2 rounded-lg shrink-0 ${activeTab === 'drive' ? 'bg-[#0B1F3A] text-[#C8A24A]' : 'bg-slate-50 text-slate-600'}`}
        >
          {t.tabDrive}
        </button>
      </div>

      {/* Main Container Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8" id="rawafed-workspace">
        
        {/* Telemetry Actions log Drawer (Only shown when state toggled) */}
        {showLogs && (
          <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 shadow-xl mb-6 font-mono text-xs space-y-3 animate-in fade-in slide-in-from-top duration-300 relative" id="telemetry-logs-board">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="font-bold flex items-center gap-1.5 text-slate-400">
                <Terminal size={14} className="text-[#C8A24A]" />
                {t.logConsole}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase font-bold text-emerald-400">● LIVE CONNECTION ACTIVE</span>
                <button 
                  onClick={() => setActionLogs([])}
                  className="text-[#C8A24A] font-bold hover:underline cursor-pointer"
                >
                  {t.clearLogs}
                </button>
              </div>
            </div>
            <div className="max-h-36 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-white">
              {actionLogs.length > 0 ? (
                actionLogs.map((log, idx) => (
                  <div key={idx} className="hover:bg-slate-800/60 p-1.5 rounded">
                    {log}
                  </div>
                ))
              ) : (
                <div className="text-slate-500 py-3">{isRtl ? 'سجل تتبع نظيف.' : 'No active logs trace.'}</div>
              )}
            </div>
          </div>
        )}

        {/* Tab Module Rendering Selection */}
        <div id="active-tab-render-container" className="animate-in fade-in duration-300">
          {activeTab === 'assistant' && (
            <AIAssistant isRtl={isRtl} onAddLog={addActionLog} />
          )}

          {activeTab === 'library' && (
            <LegalLibrary isRtl={isRtl} onAddLog={addActionLog} />
          )}

          {activeTab === 'generator' && (
            <DocGenerator isRtl={isRtl} onAddLog={addActionLog} />
          )}

          {activeTab === 'cases' && (
            <CaseManagement isRtl={isRtl} onAddLog={addActionLog} />
          )}

          {activeTab === 'portal' && (
            <ClientPortal 
              isRtl={isRtl} 
              onAddLog={addActionLog} 
              initialImportedText={importedText}
              initialImportedName={importedName}
              onClearInitialImport={() => {
                setImportedText('');
                setImportedName('');
              }}
            />
          )}

          {activeTab === 'corporate' && (
            <CompanyServices isRtl={isRtl} onAddLog={addActionLog} />
          )}

          {activeTab === 'drive' && (
            <GoogleDriveHub 
              isRtl={isRtl} 
              onAddLog={addActionLog} 
              onSelectForReview={handleSelectForReview} 
            />
          )}
        </div>
      </main>

      {/* Corporate Luxury Footer block */}
      <footer className="bg-white border-t border-slate-100 py-8 px-6 shrink-0 mt-8" id="rawafed-luxury-footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Scale size={16} className="text-[#C8A24A]" />
            <span className="font-semibold font-sans">
              © {new Date().getFullYear()} {isRtl ? 'منصة روافد القانونية الذكية للأعمال. جميع الحقوق محفوظة.' : 'Rawafed Intelligent Legal Tech Suite. All rights registered Egypt.'}
            </span>
          </div>

          <div className="flex gap-4 font-semibold font-sans text-[11px]">
            <span className="hover:text-[#0B1F3A] cursor-pointer">{isRtl ? 'شروط الخدمة والاستخدام' : 'User Terms'}</span>
            <span>•</span>
            <span className="hover:text-[#0B1F3A] cursor-pointer">{isRtl ? 'مكتب الالتزام الرقمي' : 'Compliance Center'}</span>
            <span>•</span>
            <span className="hover:text-[#0B1F3A] cursor-pointer">{isRtl ? 'التحكيم الأكاديمي' : 'Academical Arbitration'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
