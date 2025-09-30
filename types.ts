export type Role = 'admin' | 'mufti' | 'subscriber';

export const DEFAULT_FIQH_CATEGORIES = [
  'الطهارة', 'الصلاة', 'الزكاة', 'الصيام', 'الحج', 'المعاملات المالية', 'الزواج والطلاق', 'الأطعمة والأشربة', 'متفرقات'
] as const;

export type FiqhCategory = string;


export interface User {
  id: string;
  name: string;
  email: string;
  username?: string; // For admin/mufti login
  password?: string; // Should be handled securely on a backend
  role: Role;
  avatarUrl: string;
  isVerified: boolean;
}

export interface Question {
  id: string;
  questionText: string;
  answerText: string | null;
  status: 'pending' | 'answered';
  askedBy: string; // userId
  answeredBy: string | null; // userId
  createdAt: string;
  answeredAt: string | null;
  category: FiqhCategory | null;
  isAnonymous: boolean;
  isMuftiAnonymous: boolean;
}