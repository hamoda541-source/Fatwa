import React, { useState, useMemo } from 'react';
import { Question, User, FiqhCategory } from '../../types';
import Header from '../shared/Header';
import QuestionCard from '../shared/QuestionCard';
import { EditIcon } from '../icons/EditIcon';
import { HomeIcon } from '../icons/HomeIcon';
import { QuestionIcon } from '../icons/QuestionIcon';
import { PlusCircleIcon } from '../icons/PlusCircleIcon';
import { FiqhIcon } from '../FiqhIcon';


type Tab = 'public' | 'mine';

interface SubscriberViewProps {
  currentUser: User;
  questions: Question[];
  onAskQuestion: (questionText: string, isAnonymous: boolean) => void;
  onEditQuestion: (questionId: string, updatedData: { questionText: string }) => void;
  onLogout: () => void;
  users: User[];
  fiqhCategories: FiqhCategory[];
}

const SubscriberView: React.FC<SubscriberViewProps> = ({ currentUser, questions, onAskQuestion, onLogout, users, onEditQuestion, fiqhCategories }) => {
  const [activeTab, setActiveTab] = useState<Tab>('public');
  const [selectedCategory, setSelectedCategory] = useState<FiqhCategory | null>(null);
  const [newQuestion, setNewQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [editText, setEditText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newQuestion.trim()) {
      onAskQuestion(newQuestion.trim(), isAnonymous);
      setNewQuestion('');
      setIsAsking(false);
      setActiveTab('mine');
      setIsAnonymous(false);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingQuestion && editText.trim()) {
        onEditQuestion(editingQuestion.id, { questionText: editText.trim() });
        setEditingQuestion(null);
    }
  }

  const publicQuestions = useMemo(() => questions.filter(q => q.status === 'answered'), [questions]);
  const myQuestions = useMemo(() => questions.filter(q => q.askedBy === currentUser.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [questions, currentUser.id]);

  const filteredPublicQuestions = useMemo(() => {
    if (!selectedCategory) return [];
    
    const questionsInCategory = publicQuestions.filter(q => q.category === selectedCategory);
    
    if (!searchQuery.trim()) {
      return questionsInCategory;
    }

    return questionsInCategory.filter(q =>
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.answerText && q.answerText.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [publicQuestions, selectedCategory, searchQuery]);


  const handleSelectCategory = (category: FiqhCategory) => {
    setSelectedCategory(category);
    setSearchQuery(''); 
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setSearchQuery(''); 
  };
  
  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setSelectedCategory(null);
    setSearchQuery(''); 
    if(tab === 'mine') setIsAsking(false);
  };

  const openEditModal = (question: Question) => {
    setEditingQuestion(question);
    setEditText(question.questionText);
  };

  const renderContent = () => {
      if (activeTab === 'public') {
        if (!selectedCategory) {
          return (
            <div className="p-4">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 text-center">الأقسام الفقهية</h2>
              <div className="grid grid-cols-2 gap-4 animate-fade-in">
                {fiqhCategories.map((category, index) => (
                  <button 
                    key={category} 
                    onClick={() => handleSelectCategory(category)} 
                    className="p-4 bg-white border rounded-xl shadow-sm text-center text-indigo-700 font-bold hover:bg-indigo-50 transition-all hover:shadow-md hover:-translate-y-1 flex flex-col items-center justify-center gap-2"
                    style={{ animationDelay: `${index * 50}ms`}}
                    >
                    <FiqhIcon category={category} className="w-8 h-8 text-indigo-500" />
                    <span>{category}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        }

        return (
          <div className="p-4 animate-fade-in">
            <div className="flex items-center mb-4">
              <button onClick={handleBackToCategories} className="text-indigo-600 font-semibold flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1 transform scale-x-[-1]" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 15.707a1 1 0 010-1.414L6.414 10l3.879-3.879a1 1 0 10-1.414-1.414l-4.586 4.586a1 1 0 000 1.414l4.586 4.586a1 1 0 001.414 0z" clipRule="evenodd" />
                </svg>
                كل الأقسام
              </button>
              <h2 className="text-2xl font-bold text-slate-800 mr-4">{selectedCategory}</h2>
            </div>

            <div className="mb-4 relative">
                <input
                  type="search"
                  placeholder="ابحث في الأسئلة والأجوبة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-10"
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <svg className="w-5 h-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {filteredPublicQuestions.length > 0 ? (
              filteredPublicQuestions.map((q, index) => <div key={q.id} className="animate-fade-in" style={{ animationDelay: `${index * 70}ms`}}><QuestionCard question={q} users={users} /></div>)
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-500">
                  {searchQuery ? 'لا توجد نتائج تطابق بحثك.' : 'لا توجد فتاوى في هذا القسم حالياً.'}
                </p>
              </div>
            )}
          </div>
        );
      }

      if (activeTab === 'mine') {
         return (
          <div className="p-4">
             {myQuestions.length > 0 ? myQuestions.map((q, index) => (
                 <div key={q.id} className="relative animate-fade-in" style={{ animationDelay: `${index * 70}ms`}}>
                    <QuestionCard question={q} users={users} />
                    {q.status === 'pending' && (
                      <div className="absolute top-6 left-6 flex gap-2">
                        <button 
                            onClick={() => openEditModal(q)} 
                            className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                            aria-label="تعديل السؤال"
                        >
                          <EditIcon className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                 </div>
              )) : (
              <div className="text-center py-20 animate-fade-in">
                <p className="text-slate-500 text-lg">لم تقم بطرح أي أسئلة بعد.</p>
                <p className="text-slate-400 mt-2">اضغط على زر (+) لطرح سؤالك الأول</p>
              </div>
              )}
          </div>
        );
      }
      return null;
  }

  return (
    <div className="h-full flex flex-col app-container relative">
      <Header user={currentUser} onLogout={onLogout} />
      
      <div className="flex-grow overflow-y-auto pb-24">
        {renderContent()}
      </div>

      {!isAsking && (
        <button onClick={() => setIsAsking(true)} className="absolute bottom-24 right-6 bg-indigo-600 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-transform hover:scale-110 z-20" aria-label="اطرح سؤالاً جديداً">
            <PlusCircleIcon className="w-10 h-10" />
        </button>
      )}

      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-slate-200 shadow-t-md flex justify-around p-2 z-20">
        <button onClick={() => handleTabChange('public')} className={`flex flex-col items-center justify-center w-full p-2 rounded-lg transition-colors ${activeTab === 'public' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'}`}>
            <HomeIcon className="w-6 h-6 mb-1"/>
            <span className="text-xs font-bold">الفتاوى</span>
        </button>
        <button onClick={() => handleTabChange('mine')} className={`flex flex-col items-center justify-center w-full p-2 rounded-lg transition-colors ${activeTab === 'mine' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500'}`}>
            <QuestionIcon className="w-6 h-6 mb-1"/>
            <span className="text-xs font-bold">أسئلتي</span>
        </button>
      </div>
      
      {/* Ask Question Modal */}
       {isAsking && (
        <div className="absolute inset-0 bg-black bg-opacity-40 z-20" onClick={() => setIsAsking(false)}>
            <div className="absolute bottom-0 left-0 right-0 bg-white p-4 rounded-t-2xl shadow-lg animate-slide-in-up" onClick={e => e.stopPropagation()}>
                <h3 className="text-xl font-bold text-center mb-4 text-slate-800">اطرح سؤالاً جديداً</h3>
                <form onSubmit={handleSubmit}>
                    <textarea
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="اكتب سؤالك هنا بوضوح..."
                    className="input-field"
                    rows={5}
                    />
                    <div className="flex justify-between items-center mt-4">
                    <div className="flex items-center">
                        <input type="checkbox" id="anonymous" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500" />
                        <label htmlFor="anonymous" className="mr-2 text-sm text-slate-700">إخفاء الاسم</label>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setIsAsking(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-200 rounded-lg hover:bg-slate-300">إلغاء</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">إرسال</button>
                    </div>
                    </div>
                </form>
            </div>
        </div>
      )}
      
      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-30">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm animate-fade-in">
            <h3 className="font-bold text-lg mb-4 text-slate-800">تعديل السؤال</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <textarea
                value={editText}
                onChange={e => setEditText(e.target.value)}
                className="input-field"
                rows={5}
              />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setEditingQuestion(null)} className="px-4 py-2 bg-slate-200 rounded-lg">إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">حفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SubscriberView;