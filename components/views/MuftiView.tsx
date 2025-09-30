import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Question, User, FiqhCategory } from '../../types';
import Header from '../shared/Header';
import { generateFatwa } from '../../services/geminiService';
import LoadingSpinner from '../shared/LoadingSpinner';

interface MuftiViewProps {
  currentUser: User;
  questions: Question[];
  onAnswerQuestion: (questionId: string, answerText: string, category: FiqhCategory, isMuftiAnonymous: boolean) => void;
  onLogout: () => void;
  users: User[];
  fiqhCategories: FiqhCategory[];
}

const MuftiView: React.FC<MuftiViewProps> = ({ currentUser, questions, onAnswerQuestion, onLogout, users, fiqhCategories }) => {
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [category, setCategory] = useState<FiqhCategory | ''>('');
  const [isMuftiAnonymous, setIsMuftiAnonymous] = useState(false);


  const pendingQuestions = useMemo(() => questions.filter(q => q.status === 'pending'), [questions]);
  const prevPendingCount = useRef(pendingQuestions.length);

  useEffect(() => {
    if (pendingQuestions.length > prevPendingCount.current) {
      setNotification('تمت إضافة سؤال جديد!');
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000); // Auto-hide after 5 seconds
      
      return () => clearTimeout(timer);
    }
    prevPendingCount.current = pendingQuestions.length;
  }, [pendingQuestions.length]);


  const handleSelectQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setAnswer('');
    setCategory('');
    setIsMuftiAnonymous(false);
  };
  
  const handleGenerateAnswer = useCallback(async () => {
    if (!selectedQuestion) return;
    setIsLoading(true);
    const generatedAnswer = await generateFatwa(selectedQuestion.questionText);
    setAnswer(generatedAnswer);
    setIsLoading(false);
  }, [selectedQuestion]);

  const handleSubmitAnswer = () => {
    if (selectedQuestion && answer.trim() && category) {
      onAnswerQuestion(selectedQuestion.id, answer.trim(), category, isMuftiAnonymous);
      setSelectedQuestion(null);
      setAnswer('');
      setCategory('');
      setIsMuftiAnonymous(false);
    }
  };

  if (selectedQuestion) {
    const asker = users.find(u => u.id === selectedQuestion.askedBy);
    const askerName = selectedQuestion.isAnonymous ? 'مستفتٍ كريم' : (asker?.name || 'حساب محذوف');

    return (
      <div className="h-full flex flex-col app-container">
        <Header user={currentUser} onLogout={onLogout} notificationCount={pendingQuestions.length} />
        <div className="flex-grow p-4 overflow-y-auto animate-fade-in">
          <button onClick={() => setSelectedQuestion(null)} className="mb-4 text-indigo-600 font-semibold flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1 transform scale-x-[-1]" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10.293 15.707a1 1 0 010-1.414L6.414 10l3.879-3.879a1 1 0 10-1.414-1.414l-4.586 4.586a1 1 0 000 1.414l4.586 4.586a1 1 0 001.414 0z" clipRule="evenodd" />
            </svg>
            العودة للأسئلة
          </button>
          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">سؤال من: {askerName}</p>
            <p className="text-lg text-slate-800 font-medium mt-2">{selectedQuestion.questionText}</p>
          </div>
          <div className="mt-4 space-y-3">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="اكتب الإجابة هنا أو قم بإنشائها تلقائياً..."
              className="input-field"
              rows={8}
            />
             <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">اختر التصنيف الفقهي *</label>
              <select 
                value={category} 
                onChange={e => setCategory(e.target.value as FiqhCategory)} 
                className="input-field bg-white"
              >
                <option value="" disabled>-- اختر تصنيف --</option>
                {fiqhCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="flex items-center">
              <input 
                type="checkbox" id="muftiAnonymous" 
                checked={isMuftiAnonymous} onChange={e => setIsMuftiAnonymous(e.target.checked)} 
                className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500" />
              <label htmlFor="muftiAnonymous" className="mr-2 text-sm text-slate-700">الإجابة باسم: لجنة الفتوى في المجمع الفقهي العراقي</label>
            </div>
            {isLoading && <div className="my-4"><LoadingSpinner /></div>}
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button onClick={handleGenerateAnswer} disabled={isLoading} className="w-full py-2 px-4 text-sm font-medium text-indigo-700 bg-indigo-100 rounded-lg hover:bg-indigo-200 disabled:opacity-50 transition">
                {isLoading ? 'جاري الإنشاء...' : 'إنشاء إجابة (AI)'}
              </button>
              <button onClick={handleSubmitAnswer} disabled={!answer.trim() || isLoading || !category} className="w-full py-2 px-4 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition">إرسال الإجابة</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col app-container relative">
      <Header user={currentUser} onLogout={onLogout} notificationCount={pendingQuestions.length} />
       {notification && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-11/12 max-w-sm bg-indigo-600 text-white text-center p-3 rounded-lg shadow-xl z-20 flex justify-between items-center animate-fade-in-down">
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} className="font-bold text-lg mr-2 leading-none">&times;</button>
        </div>
      )}
      <div className="p-4">
        <h2 className="text-xl font-bold text-slate-800">الأسئلة المعلقة ({pendingQuestions.length})</h2>
      </div>
      <div className="flex-grow overflow-y-auto px-4">
        {pendingQuestions.length > 0 ? (
          pendingQuestions.map((q, index) => {
            const asker = users.find(u => u.id === q.askedBy);
            const askerName = q.isAnonymous ? 'مستفتٍ كريم' : (asker?.name || 'حساب محذوف');
            return (
            <div key={q.id} onClick={() => handleSelectQuestion(q)} className="bg-white p-4 rounded-lg mb-3 shadow-sm border border-slate-200 cursor-pointer hover:border-indigo-500 transition animate-fade-in" style={{ animationDelay: `${index * 50}ms`}}>
              <p className="text-slate-800">{q.questionText}</p>
              <p className="text-xs text-slate-500 mt-2">من: {askerName}</p>
            </div>
          )})
        ) : (
          <p className="text-center text-slate-500 mt-8">لا توجد أسئلة معلقة حالياً.</p>
        )}
      </div>
    </div>
  );
};

export default MuftiView;