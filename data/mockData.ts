import { User, Question } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'عبدالله', email: 'abdullah@test.com', password: '123', role: 'subscriber', avatarUrl: 'https://picsum.photos/seed/u1/100/100', isVerified: true },
  { id: 'u2', name: 'فاطمة', email: 'fatima@test.com', password: '123', role: 'subscriber', avatarUrl: 'https://picsum.photos/seed/u2/100/100', isVerified: true },
  { id: 'u3', name: 'الشيخ أحمد', email: 'sheikh@test.com', username: 'sheikh_ahmed', password: '123', role: 'mufti', avatarUrl: 'https://picsum.photos/seed/u3/100/100', isVerified: true },
  { id: 'u4', name: 'المشرف العام', email: 'admin@test.com', username: 'admin', password: '123', role: 'admin', avatarUrl: 'https://picsum.photos/seed/u4/100/100', isVerified: true },
  { id: 'u5', name: 'محمد', email: 'mohammed@test.com', password: '123', role: 'subscriber', avatarUrl: 'https://picsum.photos/seed/u5/100/100', isVerified: true },
];

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    questionText: 'ما هو حكم صيام يوم الشك؟',
    answerText: 'صيام يوم الشك، وهو يوم الثلاثين من شعبان إذا لم ير الهلال، محل خلاف بين العلماء. الجمهور على كراهته، وبعضهم على تحريمه، إلا لمن له عادة كصيام الاثنين والخميس فصادفه، أو كان عليه قضاء. والأحوط تركه.',
    status: 'answered',
    askedBy: 'u1',
    answeredBy: 'u3',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    answeredAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'الصيام',
    isAnonymous: false,
    isMuftiAnonymous: false,
  },
  {
    id: 'q2',
    questionText: 'هل يجوز إخراج زكاة الفطر نقداً؟',
    answerText: 'اختلف الفقهاء في حكم إخراج زكاة الفطر نقداً. جمهور العلماء من المالكية والشافعية والحنابلة على وجوب إخراجها طعاماً من غالب قوت أهل البلد. وأجاز الحنفية وبعض العلماء المعاصرين إخراجها نقداً إذا كان ذلك أنفع للفقير.',
    status: 'answered',
    askedBy: 'u2',
    answeredBy: 'u3',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    answeredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    category: 'الزكاة',
    isAnonymous: false,
    isMuftiAnonymous: false,
  },
  {
    id: 'q3',
    questionText: 'ما هي شروط المسح على الخفين؟',
    status: 'pending',
    answerText: null,
    askedBy: 'u5',
    answeredBy: null,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    answeredAt: null,
    category: null,
    isAnonymous: false,
    isMuftiAnonymous: false,
  },
];