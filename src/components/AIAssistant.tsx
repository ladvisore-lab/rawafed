/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Briefcase, 
  Scale, 
  BookOpen, 
  HelpCircle, 
  Sparkles, 
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { Message } from '../types';
import { apiSendToAiAssistant } from '../api';

interface AIAssistantProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
}

export default function AIAssistant({ isRtl, onAddLog }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: isRtl 
        ? 'مرحباً بك في منصة روافد الرقمية للاستشارات القانونية. أنا مستشارك القانوني الذكي ومستعد لمساعدتك في صياغة العقود، تفسير القانون المدني، الجنائي، التجاري، الأحوال الشخصية، العمالي، ومبادئ محكمة النقض المصرية. كيف يمكنني إفادتك اليوم؟'
        : 'Welcome to Rawafed Legal Digital Platform. I am your smart AI legal consultant, ready to assist you with contract drafting, interpreting Egyptian Civil, Criminal, Labor, Personal Status, Commercial laws, and Court of Cassation precedents. How can I assist you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Quick suggestion chips based on real Egyptian legal issues
  const suggestionChips = isRtl ? [
    { label: 'شروط فسخ عقد الإيجار', query: 'ما هي شروط وإجراءات فسخ عقد الإيجار لعدم سداد الأجرة وتأخر المستأجر طبقاً للقانون المصري؟' },
    { label: 'التعويض عن الفصل التعسفي', query: 'كيف يتم احتساب تعويض الفصل التعسفي للعامل في القانون المصري رقم 12 لسنة 2003؟' },
    { label: 'شروط تأسيس شركة ليمتد', query: 'ما هي خطوات وإجراءات تأسيس شركة ذات مسؤولية محدودة بالتفصيل عبر هيئة الاستثمار المصرية؟' },
    { label: 'حجية إيصالات الأمانة لدى الجنايات', query: 'ما هي دفوع البراءة في جريمة خيانة الأمانة عن إيصال الأمانة بموجب محكمة النقض المصرية؟' }
  ] : [
    { label: 'Termination of Rental Contract', query: 'What are the legal conditions to terminate a rental contract in Egypt for non-payment?' },
    { label: 'Arbitrary Dismissal compensation', query: 'How is arbitrary dismissal compensation calculated in Egyptian Labor Law 12 of 2003?' },
    { label: 'Setting up LLC in Egypt', query: 'What are the exact steps to establish a Limited Liability Company via GAFI Egypt?' },
    { label: 'Trust Receipt criminal validity', query: 'What are the main innocence defenses for trust receipts (إيصال أمانة) under Egyptian Cassation Court?' }
  ];

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setInputText('');
    
    if (onAddLog) {
      onAddLog(`User requested legal opinion: "${query.substring(0, 40)}..."`);
    }

    try {
      // Send conversational messages array to backend
      const responseText = await apiSendToAiAssistant([...messages, userMsg], query);
      
      const aiMsgId = `msg-${Date.now()}-ai`;
      const aiMsg: Message = {
        id: aiMsgId,
        sender: 'ai',
        text: '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, aiMsg]);
      
      if (onAddLog) {
        onAddLog(`AI Consultant returned legal answer. Real-time streaming to UI started.`);
      }

      let currentLength = 0;
      const totalLength = responseText.length;
      const step = Math.max(3, Math.ceil(totalLength / 120)); // Scale speed with length

      const interval = setInterval(() => {
        currentLength += step;
        if (currentLength >= totalLength) {
          clearInterval(interval);
          setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: responseText } : m));
          setIsLoading(false);
          if (onAddLog) {
            onAddLog(`AI Consultant successfully completed streaming the legal answer.`);
          }
        } else {
          const partText = responseText.substring(0, currentLength);
          setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: partText } : m));
        }
      }, 15);

    } catch (err) {
      console.error(err);
      setIsLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: isRtl 
          ? 'تم تهيئة المحادثة القانونية مجدداً. لندرس معاً قضية جديدة أو نقوم بمراجعة نصوص وعقود معينة بمطلق الاحترافية.'
          : 'Legal consultation session reset. Let us analyze a new case or evaluate custom codes together.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[650px] bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden" id="ai-assistant-card">
      {/* Mini Top Brand Status Rail with Logo styling */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white" id="ai-assistant-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#C8A24A] text-white rounded-lg shadow-inner">
            <Scale size={20} className="animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-1.5">
              {isRtl ? 'المستشار القانوني الذكي' : 'AI Legal Consultant'}
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-mono">
                {isRtl ? 'دعم مصري وعربي' : 'EG / ME Context'}
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              {isRtl ? 'مدعوم بالذكاء الاصطناعي التوليدي والتشريعات المصرية' : 'Generative AI backed by Egyptian legislation'}
            </p>
          </div>
        </div>
        
        <button 
          onClick={handleResetChat}
          className="p-2 text-slate-300 hover:text-[#C8A24A] hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium"
          title={isRtl ? 'بدء جلسة جديدة' : 'Reset Session'}
        >
          <RefreshCw size={14} />
          <span className="hidden sm:inline">{isRtl ? 'تجديد الجلسة' : 'New Session'}</span>
        </button>
      </div>

      {/* Suggestion Quick Chips in horizontal scroll */}
      <div className="bg-slate-50 border-b border-slate-100 px-4 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none" id="suggestion-chips">
        <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 whitespace-nowrap">
          <Sparkles size={12} className="text-[#C8A24A]" />
          {isRtl ? 'استشارات سريعة:' : 'Quick Queries:'}
        </span>
        <div className="flex gap-2">
          {suggestionChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(chip.query)}
              disabled={isLoading}
              className="text-xs bg-white text-slate-700 hover:bg-[#0B1F3A] hover:text-white border border-slate-200 hover:border-[#0B1F3A] px-3 py-1.5 rounded-full shadow-xs transition-all whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat messages viewport */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50" id="messages-container">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? (isRtl ? 'mr-auto flex-row-reverse' : 'ml-auto') : (isRtl ? 'ml-auto' : 'mr-auto')}`}
          >
            {/* Avatar icon */}
            <div className={`p-2 rounded-full h-9 w-9 shrink-0 flex items-center justify-center text-white ${msg.sender === 'ai' ? 'bg-[#0B1F3A]' : 'bg-[#C8A24A]'}`}>
              {msg.sender === 'ai' ? <Bot size={18} /> : <User size={18} />}
            </div>

            {/* Bubble */}
            <div className="relative group">
              <div className={`px-4.5 py-3.5 rounded-xl text-sm leading-relaxed ${
                msg.sender === 'ai' 
                  ? 'bg-white text-slate-800 border border-slate-100 shadow-xs rounded-tr-none' 
                  : 'bg-[#0B1F3A] text-white shadow-xs rounded-tl-none'
              }`}>
                {/* Text Content */}
                <div className="whitespace-pre-wrap font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
                  {msg.text}
                </div>

                {/* Sub Metadata / Copy */}
                <div className={`mt-2 flex items-center justify-between text-[10px] ${msg.sender === 'ai' ? 'text-slate-400' : 'text-slate-300'}`}>
                  <span>{msg.timestamp}</span>
                  
                  {msg.sender === 'ai' && (
                    <button
                      onClick={() => handleCopyText(msg.text, msg.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-sm hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all flex items-center gap-0.5 cursor-pointer ml-3"
                      title={isRtl ? 'نسخ النص' : 'Copy Response'}
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check size={11} className="text-emerald-500" />
                          <span className="text-emerald-500 font-medium">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy size={11} />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className={`flex gap-3 max-w-[80%] ${isRtl ? 'ml-auto' : 'mr-auto'}`}>
            <div className="p-2 bg-[#0B1F3A] text-white rounded-full h-8 w-8 flex items-center justify-center">
              <Bot size={15} />
            </div>
            <div className="bg-white border border-slate-200/80 px-4 py-3 rounded-xl rounded-tr-none shadow-xs flex items-center gap-2">
              <div className="flex space-x-1 space-x-reverse">
                <span className="block w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="block w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                <span className="block w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
              </div>
              <span className="text-xs text-slate-500 font-sans">
                {isRtl ? 'يقوم المستشار القانوني بالدراسة وتفنيد المواد القانونية...' : 'AI is examining codes & preparing analysis...'}
              </span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input panel */}
      <div className="p-4 bg-white border-t border-slate-100 flex items-center gap-3" id="ai-assistant-input-box">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={isRtl ? 'اطرح سؤالاً قانونياً (مثال: شروط دعوى بطلان عقد بيع، مستحقات التعويض)...' : 'Ask any legal question (e.g. invalid sale contract criteria, labor dispute)...'}
          className="flex-1 px-4 py-3 border border-slate-200 rounded-lg text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A] focus:ring-1 focus:ring-[#0B1F3A]/30 text-slate-800 transition-all font-sans"
          disabled={isLoading}
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || isLoading}
          className="p-3 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white rounded-lg shadow-md transition-all duration-300 disabled:opacity-40 disabled:hover:bg-[#0B1F3A] cursor-pointer"
          title={isRtl ? 'إرسال الاستشارة' : 'Send'}
        >
          <Send size={18} className={`${isRtl ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  );
}
