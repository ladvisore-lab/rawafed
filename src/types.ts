/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Case {
  id: string;
  title: string;
  clientName: string;
  court: string;
  number: string;
  stage: 'تحقيق' | 'ابتدائية' | 'استئناف' | 'نقض';
  nextHearingDate: string;
  description: string;
  status: 'active' | 'closed' | 'pending';
  type: string;
  lawyerName: string;
  expenses: number;
  fees: number;
}

export interface Hearing {
  id: string;
  caseId: string;
  caseTitle: string;
  date: string;
  courtRoom: string;
  purpose: string;
  status: 'upcoming' | 'completed' | 'postponed';
}

export interface Consultation {
  id: string;
  clientName: string;
  clientPhone: string;
  type: 'مدني' | 'جنائي' | 'تجاري' | 'شركات' | 'أحوال شخصية' | 'عمل';
  date: string;
  time: string;
  channel: 'video' | 'voice' | 'chat';
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
}

export interface LibraryArticle {
  id: string;
  title: string;
  category: 'قانون مدني' | 'قانون جنائي' | 'قانون تجاري' | 'قانون العمل' | 'قضاء إداري' | 'قانون الأحوال الشخصية' | 'مبادئ النقض';
  codeNumber?: string;
  year?: string;
  summary: string;
  fullText: string;
  tags: string[];
}

export interface DraftDocument {
  id: string;
  title: string;
  category: string;
  content: string;
  date: string;
  clientName: string;
  status: 'draft' | 'finalized';
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  type: 'hearing' | 'legislation' | 'booking' | 'system';
  read: boolean;
}
