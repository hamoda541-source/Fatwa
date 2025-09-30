import React from 'react';
import { Question, User } from '../../types';
import { UserIcon } from '../icons/UserIcon';
import { MuftiIcon } from '../icons/MuftiIcon';

interface QuestionCardProps {
  question: Question;
  users: User[];
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, users }) => {
  const asker = users.find(u => u.id === question.askedBy);
  const mufti = question.answeredBy ? users.find(u => u.id === question.answeredBy) : null;

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return `قبل ${Math.floor(interval)} سنة`;
    interval = seconds / 2592000;
    if (interval > 1) return `قبل ${Math.floor(interval)} شهر`;
    interval = seconds / 86400;
    if (interval > 1) return `قبل ${Math.floor(interval)} يوم`;
    interval = seconds / 3600;
    if (interval > 1) return `قبل ${Math.floor(interval)} ساعة`;
    interval = seconds / 60;
    if (interval > 1) return `قبل ${Math.floor(interval)} دقيقة`;
    return `قبل ${Math.floor(seconds)} ثانية`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 mb-4">
      {/* Question Section */}
      <div className="flex items-start">
        <div className="bg-slate-100 rounded-full p-2">
          <UserIcon className="w-6 h-6 text-slate-500" />
        </div>
        <div className="mr-4 flex-1">
          <div className="flex justify-between items-baseline">
            <span className="font-bold text-slate-700 text-base">{question.isAnonymous ? 'مستفتٍ كريم' : (asker?.name || 'حساب محذوف')}</span>
            <span className="text-xs text-slate-400">{timeAgo(question.createdAt)}</span>
          </div>
          <p className="text-slate-800 mt-1 text-lg leading-relaxed">{question.questionText}</p>
        </div>
      </div>

      {/* Answer Section */}
      {question.status === 'answered' && question.answerText && (
        <div className="border-t-2 border-indigo-100 pt-4 mt-4 flex items-start">
          <div className="bg-indigo-600 text-white rounded-full p-2">
            <MuftiIcon className="w-6 h-6"/>
          </div>
          <div className="mr-4 flex-1">
             <div className="flex justify-between items-baseline">
                <span className="font-bold text-indigo-700 text-base">
                  {question.isMuftiAnonymous ? 'لجنة الفتوى في المجمع الفقهي العراقي' : (mufti?.name || 'حساب محذوف')}
                </span>
                 <span className="text-xs text-slate-400">{question.answeredAt && timeAgo(question.answeredAt)}</span>
            </div>
            <p className="text-slate-600 mt-2 whitespace-pre-wrap text-md leading-relaxed">{question.answerText}</p>
          </div>
        </div>
      )}

      {/* Pending Status */}
      {question.status === 'pending' && (
        <div className="border-t border-slate-200 pt-3 mt-4 text-center">
            <span className="text-sm text-amber-700 bg-amber-100 px-3 py-1 rounded-full font-medium">بانتظار الإجابة</span>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;