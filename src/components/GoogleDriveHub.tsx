/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  FileText, 
  Search, 
  RefreshCw, 
  Trash2, 
  UploadCloud, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink,
  Bot,
  Scale,
  LogOut,
  Info,
  Sparkles,
  ArrowLeftRight
} from 'lucide-react';
import { 
  initAuth, 
  googleSignIn, 
  logout, 
  getAccessToken 
} from '../lib/googleAuth';
import { 
  listDriveFiles, 
  downloadFileContent, 
  uploadFileToDrive, 
  deleteFileFromDrive,
  GoogleDriveFile
} from '../lib/googleDrive';
import { User } from 'firebase/auth';

interface GoogleDriveHubProps {
  isRtl: boolean;
  onAddLog?: (log: string) => void;
  onSelectForReview?: (content: string, fileName: string) => void;
}

export default function GoogleDriveHub({ isRtl, onAddLog, onSelectForReview }: GoogleDriveHubProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [files, setFiles] = useState<GoogleDriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // File upload state
  const [uploadContent, setUploadContent] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // File viewing / loading
  const [selectedFileForLog, setSelectedFileForLog] = useState<GoogleDriveFile | null>(null);
  const [loadingFileContent, setLoadingFileContent] = useState(false);
  
  // Custom confirmation modal
  const [fileToDelete, setFileToDelete] = useState<GoogleDriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Initialize Auth state
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, currentToken) => {
        setUser(currentUser);
        setToken(currentToken);
        setNeedsAuth(false);
        if (onAddLog) {
          onAddLog(`Google account verified: ${currentUser.email}. Drive ready.`);
        }
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch file list when token updates
  useEffect(() => {
    if (token) {
      handleFetchFiles();
    }
  }, [token]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      if (onAddLog) {
        onAddLog('Initiating secure Google OAuth popup sign-in flow.');
      }
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        if (onAddLog) {
          onAddLog(`Sign-in complete. Authorized for user: ${result.user.email}`);
        }
      }
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
      if (onAddLog) {
        onAddLog(`Google Sign-in failed: ${err.message || err}`);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setToken(null);
      setNeedsAuth(true);
      setFiles([]);
      if (onAddLog) {
        onAddLog('Google session signed out successfully.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFetchFiles = async () => {
    if (!token) return;
    setIsLoadingFiles(true);
    try {
      const driveFiles = await listDriveFiles(token, searchQuery);
      setFiles(driveFiles);
      if (onAddLog) {
        onAddLog(`Received ${driveFiles.length} files from Google Drive listing.`);
      }
    } catch (err: any) {
      console.error(err);
      if (onAddLog) {
        onAddLog(`Failed to load Drive files: ${err.message || err}`);
      }
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !uploadName.trim() || !uploadContent.trim()) return;

    setIsUploading(true);
    setUploadSuccess(null);
    try {
      const fileName = uploadName.endsWith('.txt') ? uploadName : `${uploadName}.txt`;
      if (onAddLog) {
        onAddLog(`Uploading manual contract content as: '${fileName}' to Google Drive.`);
      }

      await uploadFileToDrive(token, fileName, uploadContent, 'text/plain');
      setUploadSuccess(isRtl ? 'تم رفع العقد بنجاح إلى ملفاتك بقوقل درايف!' : 'Legal document successfully saved to your Google Drive!');
      setUploadName('');
      setUploadContent('');
      handleFetchFiles();

      setTimeout(() => setUploadSuccess(null), 4000);
    } catch (err: any) {
      console.error(err);
      if (onAddLog) {
        onAddLog(`Google Drive upload failed: ${err.message || err}`);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const triggerReview = async (file: GoogleDriveFile) => {
    if (!token) return;
    setLoadingFileContent(true);
    setSelectedFileForLog(file);

    try {
      if (onAddLog) {
        onAddLog(`Downloading content for Google Drive file: '${file.name}'`);
      }
      const rawText = await downloadFileContent(token, file.id, file.mimeType);
      
      if (onAddLog) {
        onAddLog(`Exported plain text complete. Passing directly to AI legal Auditor tab.`);
      }

      if (onSelectForReview) {
        onSelectForReview(rawText, file.name);
      }
    } catch (err: any) {
      console.error(err);
      alert(isRtl 
        ? 'حدث خطأ أثناء تحميل محتوى الملف الفعلي، يرجى التأكد من أن الملف نصي أو عقد قابل للقراءة.' 
        : 'Could not load text from this file. Only standard text format and Google Documents are supported.'
      );
    } finally {
      setLoadingFileContent(false);
      setSelectedFileForLog(null);
    }
  };

  const confirmDeleteFile = (file: GoogleDriveFile) => {
    setFileToDelete(file);
  };

  const handleDeleteProceed = async () => {
    if (!token || !fileToDelete) return;
    setIsDeleting(true);
    try {
      if (onAddLog) {
        onAddLog(`Sending hard delete directive for Google Drive file: '${fileToDelete.name}'`);
      }
      await deleteFileFromDrive(token, fileToDelete.id);
      if (onAddLog) {
        onAddLog(`File deleted successfully from Drive storage.`);
      }
      setFileToDelete(null);
      handleFetchFiles();
    } catch (err: any) {
      console.error(err);
      if (onAddLog) {
        onAddLog(`Google Drive delete command rejected: ${err.message || err}`);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="google-drive-hub-wrapper">
      {/* Active Deletion Modal (Adhering to strict user confirmation constraints) */}
      {fileToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in" id="delete-confirmation-dialog">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
            <div className="space-y-2">
              <h3 className="font-extrabold text-lg text-slate-800">
                {isRtl ? 'تأكيد حذف الملف من قوقل درايف' : 'Confirm Google Drive Deletion'}
              </h3>
              <p className="text-sm text-slate-500 font-medium">
                {isRtl 
                  ? `هل أنت متأكد تماماً من رغبتك في حذف الملف "${fileToDelete.name}" بشكل دائم؟ لا يمكن الاسترداد بعد التأكيد.` 
                  : `Are you sure you want to permanently delete "${fileToDelete.name}" from your Google Drive? This action cannot be undone.`}
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <button
                disabled={isDeleting}
                onClick={handleDeleteProceed}
                className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {isDeleting ? (isRtl ? 'جاري الحذف...' : 'Deleting...') : (isRtl ? 'نعم، احذف الملف' : 'Yes, Delete File')}
              </button>
              <button
                disabled={isDeleting}
                onClick={() => setFileToDelete(null)}
                className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer"
              >
                {isRtl ? 'إلغاء الأمر' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Column: Files section */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6 workspace-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
                <Folder size={22} />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#0B1F3A]">
                  {isRtl ? 'مركز ملفات قوقل درايف للمستندات' : 'Google Drive Document Hub'}
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  {isRtl ? 'تصفح وفحص العقود المخزنة سحابياً بشكل حي' : 'Browse, manage, and audit cloud-hosted documents instantly'}
                </p>
              </div>
            </div>

            {/* Google Authentication States */}
            {!needsAuth && user && (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs">
                <div className="text-left font-sans">
                  <div className="font-extrabold text-slate-700">{user.displayName || 'Google Member'}</div>
                  <div className="text-slate-400 font-medium text-[10px]">{user.email}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 bg-white border border-slate-200 hover:border-red-200 text-slate-500 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                  title={isRtl ? 'تسجيل الخروج من قوقل' : 'Sign Out Account'}
                >
                  <LogOut size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Setup Google OAuth if required */}
          {needsAuth ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-5">
              <div className="w-16 h-16 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center shadow-inner animate-bounce">
                <Folder size={32} />
              </div>
              <div className="space-y-2 max-w-md">
                <h4 className="font-bold text-slate-800 text-sm">
                  {isRtl ? 'ربط حساب قوقل درايف بنظام روافد' : 'Connect Google Drive Storage'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans px-4">
                  {isRtl 
                    ? 'قم بمراجعة الكارت بالأسفل ليرتبط حسابك سحابياً. هذا الأمر سيتيح لك اختيار نصوص العقود والصكوك من قوقل درايف فوراً وتدقيق الأخطاء.'
                    : 'Review the card below to connect Google Drive to your app. Once enabled, you can browse, import, and review contracts directly from Google Drive.'}
                </p>
              </div>

              {/* Official Google Button */}
              <button 
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button text-xs font-bold cursor-pointer hover:shadow-md transition-shadow disabled:opacity-50"
              >
                <div className="gsi-material-button-state"></div>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" xmlnsXlink="http://www.w3.org/1999/xlink" className="block w-4 h-4">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents font-sans">{isLoggingIn ? (isRtl ? 'جاري الاتصال بقوقل...' : 'Connecting...') : (isRtl ? 'تسجيل الدخول الآمن بقوقل' : 'Sign in with Google')}</span>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-5">
              {/* Search & Controller toolbar */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={16} className={`absolute top-3.5 text-slate-400 ${isRtl ? 'right-3.5' : 'left-3.5'}`} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleFetchFiles()}
                    placeholder={isRtl ? 'البحث بالاسم في ملفات قوقل درايف...' : 'Search files in Google Drive...'}
                    className={`w-full py-2.5 bg-slate-5 w-full border border-slate-200 rounded-xl text-xs text-slate-700 hover:bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B1F3A]/60 transition-all font-sans ${isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'}`}
                  />
                </div>
                <button
                  onClick={handleFetchFiles}
                  disabled={isLoadingFiles}
                  className="p-3 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white rounded-xl shadow-xs transition-colors duration-200 cursor-pointer flex items-center gap-1.5"
                  title={isRtl ? 'تحديث النتائج' : 'Refresh list'}
                >
                  <RefreshCw size={15} className={`animate-idle ${isLoadingFiles ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Files Viewport List */}
              <div className="border border-slate-100 rounded-xl overflow-hidden max-h-[380px] overflow-y-auto" id="files-scrollable">
                <table className="w-full text-xs text-right text-slate-600 font-sans" dir={isRtl ? 'rtl' : 'ltr'}>
                  <thead className="bg-[#0B1F3A]/5 text-slate-500 font-bold border-b border-slate-150">
                    <tr>
                      <th className="p-3 text-center w-12">#</th>
                      <th className="p-3 text-right">{isRtl ? 'اسم المستند' : 'File Name'}</th>
                      <th className="p-3 text-right hidden md:table-cell">{isRtl ? 'الحجم' : 'Size'}</th>
                      <th className="p-3 text-right hidden md:table-cell">{isRtl ? 'آخر تعديل' : 'Last Modified'}</th>
                      <th className="p-3 text-center w-28">{isRtl ? 'خيارات' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {files.length > 0 ? (
                      files.map((file, index) => {
                        const isDocReadable = file.mimeType === 'text/plain' || file.mimeType === 'application/vnd.google-apps.document';
                        return (
                          <tr key={file.id} className="hover:bg-slate-50/50 transition-all">
                            <td className="p-3 text-center text-slate-400 font-mono">
                              {index + 1}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center gap-2">
                                <FileText size={15} className={isDocReadable ? 'text-[#C8A24A]' : 'text-slate-400'} />
                                <div className="max-w-[180px] sm:max-w-[285px] truncate font-bold text-slate-800" title={file.name}>
                                  {file.name}
                                </div>
                              </div>
                              <span className="text-[9px] text-slate-400 block mt-0.5 max-w-[180px] truncate font-sans">
                                {file.mimeType}
                              </span>
                            </td>
                            <td className="p-3 text-right hidden md:table-cell font-sans text-slate-500">
                              {file.size ? `${(parseInt(file.size) / 1024).toFixed(1)} KB` : '—'}
                            </td>
                            <td className="p-3 text-right hidden md:table-cell font-sans text-slate-500">
                              {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                {isDocReadable ? (
                                  <button
                                    onClick={() => triggerReview(file)}
                                    disabled={loadingFileContent && selectedFileForLog?.id === file.id}
                                    className="p-1 px-2.5 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white rounded-md text-[10px] font-bold tracking-tight transition-all cursor-pointer flex items-center gap-1 shrink-0"
                                    title={isRtl ? 'استدعاء وتدقيق بالذكاء الاصطناعي' : 'Import for AI Audit'}
                                  >
                                    {loadingFileContent && selectedFileForLog?.id === file.id ? (
                                      <RefreshCw size={10} className="animate-spin" />
                                    ) : (
                                      <Bot size={11} />
                                    )}
                                    <span>{isRtl ? 'افحص' : 'Audit'}</span>
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-slate-400 px-1.5 py-0.5 bg-slate-100 rounded">
                                    {isRtl ? 'غير نصي' : 'Binary'}
                                  </span>
                                )}

                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noreferrer referrer"
                                    className="p-1 text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 rounded transition"
                                    title={isRtl ? 'فتح في قوقل درايف الجديد' : 'Open in Google Drive tab'}
                                  >
                                    <ExternalLink size={12} />
                                  </a>
                                )}

                                <button
                                  onClick={() => confirmDeleteFile(file)}
                                  className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition cursor-pointer"
                                  title={isRtl ? 'حذف من السحابة' : 'Delete file permanent'}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 font-medium">
                          {isLoadingFiles 
                            ? (isRtl ? 'جاري الاتصال والبحث داخل حسابك...' : 'Querying folders in secure sandbox...')
                            : (isRtl ? 'لا توجد تيج من ملفات التصفح لقوقل درايف.' : 'No readable standard texts in your Drive store.')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Column: Upload drafted doc to Drive helper */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6 workspace-card">
          <div className="flex items-center gap-3 border-b border-slate-150 pb-4 mb-4">
            <div className="p-2.5 bg-gold-50 text-[#C8A24A] bg-[#C8A24A]/10 rounded-xl">
              <UploadCloud size={20} />
            </div>
            <div>
              <h4 className="font-extrabold text-[#0B1F3A] text-sm">
                {isRtl ? 'حفظ مسودة جديدة إلى درايف' : 'Save New Document to Drive'}
              </h4>
              <p className="text-[11px] text-slate-400 font-medium">
                {isRtl ? 'اكتب أو الصق نص قانوني لرفعه كمستند سحابي سليم' : 'Paste text template to push to Google Drive'}
              </p>
            </div>
          </div>

          {needsAuth ? (
            <div className="p-8 text-center text-slate-400 text-xs font-medium space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
              <Info size={18} className="mx-auto text-slate-400" />
              <p>
                {isRtl 
                  ? 'يتعين تسجيل الدخول بقوقل أولاً لتنشيط الصيانة ورفع المستندات والاتفاقيات.' 
                  : 'Requires active Google Sign-In to activate instant upload utilities.'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleUploadFile} className="space-y-4">
              {uploadSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 text-[11px] rounded-xl font-medium flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">
                  {isRtl ? 'اسم المستند الجديد:' : 'Document Title:'}
                </label>
                <input
                  type="text"
                  required
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder={isRtl ? 'مثال: ملحق عقد إيجار شقة الدقي' : 'e.g. LLC Setup Application'}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-lg focus:outline-none focus:border-[#C8A24A] text-slate-800 font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">
                  {isRtl ? 'نص المسودة / البنود:' : 'Legal Text Clauses:'}
                </label>
                <textarea
                  required
                  rows={8}
                  value={uploadContent}
                  onChange={(e) => setUploadContent(e.target.value)}
                  placeholder={isRtl ? 'اكتب البنود القانونية بالتطابق مع اللوائح المدنية...' : 'Write or paste entire legal contract clauses...'}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 focus:bg-white rounded-lg focus:outline-none focus:border-[#C8A24A] text-slate-800 font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={isUploading || !uploadContent.trim() || !uploadName.trim()}
                className="w-full py-2.5 bg-[#0B1F3A] hover:bg-[#C8A24A] text-white rounded-xl text-xs font-bold transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer disabled:opacity-50"
              >
                {isUploading ? (isRtl ? 'جاري الرفع والسداد...' : 'Saving safely...') : (isRtl ? 'حفظ سحابي بـ قوقل درايف' : 'Save to Google Drive')}
              </button>
            </form>
          )}
        </div>

        {/* Informative card about compliance and storage integration */}
        <div className="bg-[#0B1F3A] text-white rounded-2xl p-5 space-y-3 relative overflow-hidden border border-[#C8A24A]/20">
          <div className="absolute right-0 bottom-0 w-24 h-24 bg-[#C8A24A]/5 rounded-full filter blur-xl" />
          <h4 className="text-xs font-bold font-sans text-[#C8A24A] flex items-center gap-1.5">
            <Sparkles size={13} />
            {isRtl ? 'تكامل سحابي مدعوم بالأمان' : 'Secure Cloud Legal Tech Compliance'}
          </h4>
          <p className="text-[11px] leading-relaxed text-slate-350 font-sans">
            {isRtl 
              ? 'إن جميع المستندات التي يتم استيرادها من قوقل درايف تتم عبر رمز حماية مؤقت مخزن بالذاكرة فقط (In-memory cached token) حمايةً لسرية عقودك وبيانات شركتك المالية والضريبية طبقاً لنظام حماية البيانات المصري الجديد.'
              : 'All document imports from Google Drive occur via temporary in-memory tokens. This guarantees zero file storage leak and shields corporate or individual legal counsel records.'}
          </p>
        </div>
      </div>
    </div>
  );
}
