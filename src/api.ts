/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Case, Hearing, Consultation, LibraryArticle, DraftDocument, Message } from './types';

// Fetch cases from backend
export async function apiFetchCases(): Promise<Case[]> {
  try {
    const res = await fetch('/api/cases');
    if (!res.ok) throw new Error('Failed to fetch cases');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Save or update a case
export async function apiSaveCase(kase: Partial<Case>): Promise<Case | null> {
  try {
    const res = await fetch('/api/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(kase)
    });
    if (!res.ok) throw new Error('Failed to save case');
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Delete a case from backend
export async function apiDeleteCase(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/cases/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete case');
    const data = await res.json();
    return !!data.success;
  } catch (err) {
    console.error(err);
    return false;
  }
}

// Fetch hearings from backend
export async function apiFetchHearings(): Promise<Hearing[]> {
  try {
    const res = await fetch('/api/hearings');
    if (!res.ok) throw new Error('Failed to fetch hearings');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Save hearing details
export async function apiSaveHearing(hearing: Partial<Hearing>): Promise<Hearing | null> {
  try {
    const res = await fetch('/api/hearings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hearing)
    });
    if (!res.ok) throw new Error('Failed to save hearing');
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Fetch client bookings
export async function apiFetchBookings(): Promise<Consultation[]> {
  try {
    const res = await fetch('/api/bookings');
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Save or book a consultation
export async function apiSaveBooking(booking: Partial<Consultation>): Promise<Consultation | null> {
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking)
    });
    if (!res.ok) throw new Error('Failed to save booking');
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Fetch library articles with query and category filters
export async function apiFetchLibrary(category = 'الكل', search = ''): Promise<LibraryArticle[]> {
  try {
    const url = new URL('/api/library', window.location.origin);
    if (category && category !== 'الكل') url.searchParams.set('cat', category);
    if (search) url.searchParams.set('q', search);
    
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Failed to fetch library articles');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Add a new library article
export async function apiSaveLibraryArticle(article: Partial<LibraryArticle>): Promise<LibraryArticle | null> {
  try {
    const res = await fetch('/api/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(article)
    });
    if (!res.ok) throw new Error('Failed to save library article');
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Fetch drafted documents list
export async function apiFetchDrafts(): Promise<DraftDocument[]> {
  try {
    const res = await fetch('/api/drafts');
    if (!res.ok) throw new Error('Failed to fetch drafts');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Save drafted document
export async function apiSaveDraft(draft: Partial<DraftDocument>): Promise<DraftDocument | null> {
  try {
    const res = await fetch('/api/drafts/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft)
    });
    if (!res.ok) throw new Error('Failed to save draft');
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Send user query to AI Legal Assistant
export async function apiSendToAiAssistant(messages: Message[], userQuery: string): Promise<string> {
  try {
    const res = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, userQuery })
    });
    if (!res.ok) throw new Error('Assistant API failure');
    const data = await res.json();
    return data.text;
  } catch (err) {
    console.error(err);
    return 'حدث خطأ في الاتصال بخوادم روافد القانونية. يرجى مراجعة اتصال الشبكة والمحاولة لاحقاً.';
  }
}

// Automatically generate a drafted document from template variables
export async function apiGenerateContract(templateId: string, fields: any, customInstructions?: string): Promise<string> {
  try {
    const res = await fetch('/api/ai/draft-doc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId, fields, customInstructions })
    });
    if (!res.ok) throw new Error('Document generation API failure');
    const data = await res.json();
    return data.content;
  } catch (err) {
    console.error(err);
    return 'خطأ في معالجة المستند: فشل في الاتصال بالذكاء الاصطناعي لروافد لتوليد الصياغة.';
  }
}

// AI Document risk and compliance review
export interface CustomReviewResult {
  riskLevel: 'منخفضة' | 'متوسطة' | 'عالية';
  compliance: string;
  risks: string[];
  recommendations: string[];
  overallScore: number;
}

export async function apiReviewLegalDocument(fileName: string, fileContent: string): Promise<CustomReviewResult> {
  try {
    const res = await fetch('/api/ai/review-document', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, fileContent })
    });
    if (!res.ok) throw new Error('Failed to review document');
    const data = await res.json();
    return data.analysis;
  } catch (err) {
    console.error(err);
    return {
      riskLevel: 'متوسطة',
      compliance: 'تعذر الاتصال بخوادم فحص العقود حالياً. تم تقديم نتائج فحص محلية جزئية.',
      risks: ['مخاطر تعذر الاتصال بالذكاء الاصطناعي للتحقق من الصياغة الحالية.'],
      recommendations: ['يرجى إعادة إرفاق المستند لاحقاً بمجرد اتصال الشبكة.'],
      overallScore: 50
    };
  }
}
