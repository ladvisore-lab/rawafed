/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Plus, 
  Library, 
  FileText, 
  Check, 
  ChevronRight, 
  ChevronLeft,
  X,
  Globe,
  PlusCircle,
  Hash
} from 'lucide-react';
import { LibraryArticle } from '../types';
import { apiFetchLibrary, apiSaveLibraryArticle } from '../api';

interface LegalLibraryProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
}

export default function LegalLibrary({ isRtl, onAddLog }: LegalLibraryProps) {
  const [articles, setArticles] = useState<LibraryArticle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedArticle, setSelectedArticle] = useState<LibraryArticle | null>(null);
  
  // Adding legislative item form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<LibraryArticle['category']>('قانون مدني');
  const [newCodeNumber, setNewCodeNumber] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newFullText, setNewFullText] = useState('');
  const [newTagsStr, setNewTagsStr] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = isRtl 
    ? ['الكل', 'قانون مدني', 'قانون جنائي', 'قانون تجاري', 'قانون العمل', 'قضاء إداري', 'قانون الأحوال الشخصية', 'مبادئ النقض']
    : ['All', 'Civil Law', 'Criminal Law', 'Commercial Law', 'Labor Law', 'Administrative Law', 'Family Law', 'Cassation Court'];

  // Categories map to Hebrew or Arabic types internally
  const getCatMapping = (cat: string) => {
    if (isRtl) return cat;
    // Map LTR labels to Egypt category tags
    switch(cat) {
      case 'All': return 'الكل';
      case 'Civil Law': return 'قانون مدني';
      case 'Criminal Law': return 'قانون جنائي';
      case 'Commercial Law': return 'قانون تجاري';
      case 'Labor Law': return 'قانون العمل';
      case 'Administrative Law': return 'قضاء إداري';
      case 'Family Law': return 'قانون الأحوال الشخصية';
      case 'Cassation Court': return 'مبادئ النقض';
      default: return 'الكل';
    }
  };

  useEffect(() => {
    loadLibrary();
  }, [selectedCategory, searchQuery]);

  const loadLibrary = async () => {
    const internalCat = getCatMapping(selectedCategory);
    const results = await apiFetchLibrary(internalCat, searchQuery);
    setArticles(results);
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newFullText) return;
    setIsSubmitting(true);

    const tags = newTagsStr
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const newItem: Partial<LibraryArticle> = {
      title: newTitle,
      category: newCategory,
      codeNumber: newCodeNumber,
      year: newYear,
      summary: newSummary,
      fullText: newFullText,
      tags
    };

    try {
      const saved = await apiSaveLibraryArticle(newItem);
      if (saved) {
        if (onAddLog) {
          onAddLog(`Lawyer submitted new legislation to Library: "${newTitle}"`);
        }
        setShowAddForm(false);
        // Reset form
        setNewTitle('');
        setNewCodeNumber('');
        setNewYear('');
        setNewSummary('');
        setNewFullText('');
        setNewTagsStr('');
        
        loadLibrary();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6" id="legal-library-module">
      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
        <div className="flex-1 relative">
          <span className={`absolute inset-y-0 flex items-center px-4.5 text-slate-400 ${isRtl ? 'right-0' : 'left-0'}`}>
            <Search size={18} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRtl ? 'ابحث في نصوص التشريعات واللوائح ومبادئ محكمة النقض...' : 'Search in legislation codes, articles, and rulings...'}
            className={`w-full py-2.5 bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-sm text-slate-800 border-none rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B1F3A]/30 transition-all ${isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'}`}
          />
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
        >
          <Plus size={16} />
          {isRtl ? 'تسجيل تشريع / حكم سابقة' : 'Index Code / Precedent'}
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none" id="categories-tabs">
        {categories.map((cat, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs px-4 py-2.5 rounded-lg font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap border ${
              selectedCategory === cat 
                ? 'bg-[#0B1F3A] border-[#0B1F3A] text-[#C8A24A]' 
                : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid List representation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="library-articles-grid">
        {articles.length > 0 ? (
          articles.map((item) => (
            <div 
              key={item.id}
              className="bg-white rounded-xl border border-slate-100 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group h-full hover:-translate-y-1"
            >
              <div className="p-5 flex-1 flex flex-col">
                {/* Category Badge & Code */}
                <div className="flex items-center justify-between text-xs font-sans text-slate-400 mb-3">
                  <span className="bg-slate-100 text-[#0B1F3A] px-2.5 py-1 rounded-sm font-semibold">
                    {item.category}
                  </span>
                  {item.year && (
                    <span className="flex items-center gap-1">
                      <Globe size={12} className="text-[#C8A24A]" />
                      {item.year}
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-slate-800 group-hover:text-[#0B1F3A] transition-colors line-clamp-2 text-sm leading-snug mb-2 font-sans">
                  {item.title}
                </h4>

                <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed flex-1">
                  {item.summary}
                </p>

                {/* Tags array */}
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-50">
                  {item.tags.slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded-sm flex items-center gap-0.5">
                      <Hash size={9} className="text-slate-400" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button Footer inside Card */}
              <div className="p-4.5 bg-slate-50/50 border-t border-slate-100 rounded-b-xl flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 font-mono">
                  {item.codeNumber || 'تفنين وطني'}
                </span>
                <button
                  onClick={() => setSelectedArticle(item)}
                  className="text-slate-700 hover:text-[#0B1F3A] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {isRtl ? 'الاطلاع على البنود' : 'Read Article'}
                  {isRtl ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-16 bg-white rounded-xl border border-dashed border-slate-200 text-center text-slate-400" id="library-empty">
            <BookOpen size={48} className="mx-auto text-slate-300 mb-3 animate-pulse" />
            <p className="text-sm font-semibold">
              {isRtl ? 'لم نجد أي مراجع أو سوابق مضافة مطابقة لبحثك.' : 'No legislation or rulings found matching your search.'}
            </p>
            <p className="text-xs mt-1">
              {isRtl ? 'بإمكانك إضافة أول تشريع وتوثيقه بالضغط على الزر بالأعلى.' : 'Type another query or record a custom legislation above.'}
            </p>
          </div>
        )}
      </div>

      {/* Article Detail Slide-over / Modal (Enforced Amiri script for core text!) */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="article-detail-modal">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
            {/* Modal header */}
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Library size={18} className="text-[#C8A24A]" />
                <span className="text-xs bg-slate-800 text-[#C8A24A] font-semibold px-2 py-1 rounded">
                  {selectedArticle.category}
                </span>
              </div>
              <button 
                onClick={() => setSelectedArticle(null)}
                className="text-slate-300 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal content */}
            <div className="p-6 overflow-y-auto space-y-4">
              <h3 className="font-bold text-slate-900 text-lg leading-snug">
                {selectedArticle.title}
              </h3>
              
              <div className="flex flex-wrap gap-4 text-xs text-slate-400 font-sans border-b border-slate-100 pb-3">
                {selectedArticle.codeNumber && (
                  <div>
                    <span className="font-semibold text-slate-600">{isRtl ? 'المرجع الرسمي: ' : 'Official Ref: '}</span>
                    {selectedArticle.codeNumber}
                  </div>
                )}
                {selectedArticle.year && (
                  <div>
                    <span className="font-semibold text-slate-600">{isRtl ? 'سنة التشريع: ' : 'Legislation Year: '}</span>
                    {selectedArticle.year}
                  </div>
                )}
              </div>

              {/* Amiri Arabic typeface container for authentic court-room legal script reading feel */}
              <div>
                <span className="text-xs font-semibold text-slate-400">{isRtl ? 'الملخص المقتضب:' : 'Brief Abstract:'}</span>
                <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg mt-1 font-sans">
                  {selectedArticle.summary}
                </p>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#0B1F3A] block mb-2">{isRtl ? 'نص البند والمادة القانونية:' : 'Codified Legal Text:'}</span>
                <div 
                  className="border-r-4 border-[#C8A24A] bg-[#0b1f3a]/5 p-5 rounded-l-lg text-slate-900 leading-relaxed font-serif text-lg tracking-wide whitespace-pre-line"
                  dir="rtl"
                >
                  {selectedArticle.fullText}
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 pt-3">
                {selectedArticle.tags.map((tag, idx) => (
                  <span key={idx} className="text-[11px] bg-slate-100 text-slate-600 px-3 py-1 rounded-full flex items-center gap-1">
                    <Hash size={10} className="text-[#C8A24A]" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Modal footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedArticle(null)}
                className="bg-[#0B1F3A] text-white hover:bg-[#C8A24A] text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                {isRtl ? 'إغلاق المرجع' : 'Close Article'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add legislative article form modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="add-legislation-modal">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-base flex items-center gap-2">
                <PlusCircle size={18} className="text-[#C8A24A]" />
                {isRtl ? 'إندكس وحفظ تشريع أو مبدأ قضائي بمكتبة روافد' : 'Index Code Precedent in Library'}
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-300 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddArticle} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'عنوان المرجعية / المادة القانونية *' : 'Reference / Article Title *'}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isRtl ? 'مثلاً: المادة 158 من القانون المدني المصري' : 'e.g. Article 158 of Egyptian Civil Code'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'تصنيف المرجع *' : 'Category *'}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as LibraryArticle['category'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  >
                    <option value="قانون مدني">{isRtl ? 'قانون مدني' : 'Civil Law'}</option>
                    <option value="قانون جنائي">{isRtl ? 'قانون جنائي' : 'Criminal Law'}</option>
                    <option value="قانون تجاري">{isRtl ? 'قانون تجاري' : 'Commercial Law'}</option>
                    <option value="قانون العمل">{isRtl ? 'قانون العمل' : 'Labor Law'}</option>
                    <option value="قضاء إداري">{isRtl ? 'قضاء إداري' : 'Administrative Law'}</option>
                    <option value="قانون الأحوال الشخصية">{isRtl ? 'قانون الأحوال الشخصية' : 'Personal Status Law'}</option>
                    <option value="مبادئ النقض">{isRtl ? 'مبادئ النقض' : 'Court Precedents'}</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'رقم القانون أو الطعن' : 'Law Ref/Appeal Number'}
                  </label>
                  <input
                    type="text"
                    value={newCodeNumber}
                    onChange={(e) => setNewCodeNumber(e.target.value)}
                    placeholder={isRtl ? 'مثال: قانون 131 لسنة 1948' : 'e.g. Law 131 of 1948'}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'سنة التشريع/الحكم' : 'Year of Enactment'}
                  </label>
                  <input
                    type="text"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    placeholder="2026"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {isRtl ? 'الوسوم (مفصولة بفاصلة ,)' : 'Tags (separated by commas ,)'}
                  </label>
                  <input
                    type="text"
                    value={newTagsStr}
                    onChange={(e) => setNewTagsStr(e.target.value)}
                    placeholder={isRtl ? 'شروط فسخ , الشرط الفاسخ , ضرر' : 'termination, civil law, default'}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'ملخص مقتضب للبحث السريع *' : 'Brief Abstract / Summary *'}
                </label>
                <textarea
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  rows={2}
                  required
                  placeholder={isRtl ? 'شرح وجيز لقاعدة المادة ليفهمها غير الفني بأسرع وقت...' : 'A short simple abstract outlining the main concept...'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-sans"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isRtl ? 'نص المادة القانونية الكامل أو الحيثيات القضائية *' : 'Codified Legal Core Text *'}
                </label>
                <textarea
                  value={newFullText}
                  onChange={(e) => setNewFullText(e.target.value)}
                  rows={5}
                  required
                  placeholder={isRtl ? 'اكتب تدوين المادة بعبارات دقيقة أو نص الجزء المستقر بقضاء محكمة النقض...' : 'Paste or type the formal codified text clauses in full detail...'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] text-slate-800 font-serif text-base"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isRtl ? 'تراجع' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  {isSubmitting ? (isRtl ? 'جاري الفهرسة...' : 'Indexing...') : (isRtl ? 'حفظ وفهرسة' : 'Authorize & Index')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
