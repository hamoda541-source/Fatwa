import React, { useState, useMemo } from 'react';
import { Question, User, Role, FiqhCategory } from '../../types';
import Header from '../shared/Header';
import { EditIcon } from '../icons/EditIcon';
import { DeleteIcon } from '../icons/DeleteIcon';

type Tab = 'dashboard' | 'users' | 'content' | 'settings';

interface AdminViewProps {
  currentUser: User;
  allUsers: User[];
  allQuestions: Question[];
  fiqhCategories: FiqhCategory[];
  onDeleteUser: (userId: string) => void;
  onDeleteQuestion: (questionId: string) => void;
  onLogout: () => void;
  // FIX: Updated onAddUser to align with the implementation in App.tsx which handles 'isVerified'.
  onAddUser: (user: Omit<User, 'id'|'avatarUrl' | 'isVerified'>) => void;
  onEditUser: (userId: string, updatedData: Partial<Pick<User, 'name' | 'email' | 'role' | 'username' | 'password'>>) => void;
  onEditQuestion: (questionId: string, updatedData: Partial<Pick<Question, 'questionText' | 'answerText' | 'answeredBy' | 'category' | 'isMuftiAnonymous'>>) => void;
  onAddFiqhCategory: (category: FiqhCategory) => void;
  onDeleteFiqhCategory: (category: FiqhCategory) => void;
}

const StatCard: React.FC<{title: string; value: string | number; description: string}> = ({title, value, description}) => (
    <div className="bg-white p-4 rounded-xl shadow border border-slate-200">
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
        <p className="text-xs text-slate-400 mt-1">{description}</p>
    </div>
);


const AdminView: React.FC<AdminViewProps> = (props) => {
  const { currentUser, allUsers, allQuestions, fiqhCategories, onDeleteUser, onDeleteQuestion, onLogout, onAddUser, onEditUser, onEditQuestion, onAddFiqhCategory, onDeleteFiqhCategory } = props;
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  // State for modals
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  
  // State for forms
  const [formData, setFormData] = useState<any>({});
  const [settingsFormData, setSettingsFormData] = useState({
      name: currentUser.name,
      username: currentUser.username || '',
      password: '',
  });
  const [newCategory, setNewCategory] = useState('');
  
  // State for search and filters
  const [userSearch, setUserSearch] = useState('');
  const [questionSearch, setQuestionSearch] = useState('');
  const [questionStatusFilter, setQuestionStatusFilter] = useState<'all' | 'pending' | 'answered'>('all');

  // Memoized calculations for dashboard and lists
  const stats = useMemo(() => {
    const answered = allQuestions.filter(q => q.status === 'answered');
    const pending = allQuestions.filter(q => q.status === 'pending');
    let totalResponseTime = 0;
    answered.forEach(q => {
        if(q.answeredAt && q.createdAt){
            totalResponseTime += new Date(q.answeredAt).getTime() - new Date(q.createdAt).getTime();
        }
    });
    const avgResponseHours = answered.length > 0 ? (totalResponseTime / answered.length / (1000 * 60 * 60)).toFixed(1) : 0;
    
    return {
        totalUsers: allUsers.length,
        pendingQuestions: pending.length,
        answeredQuestions: answered.length,
        avgResponse: `${avgResponseHours} ساعة`,
    }
  }, [allUsers, allQuestions]);
  
  const filteredUsers = useMemo(() => 
    allUsers.filter(u => 
        u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
        u.email.toLowerCase().includes(userSearch.toLowerCase())
    ), [allUsers, userSearch]);

  const filteredQuestions = useMemo(() => 
    allQuestions.filter(q => {
        const matchesSearch = q.questionText.toLowerCase().includes(questionSearch.toLowerCase()) ||
                              (q.answerText && q.answerText.toLowerCase().includes(questionSearch.toLowerCase()));
        const matchesStatus = questionStatusFilter === 'all' || q.status === questionStatusFilter;
        return matchesSearch && matchesStatus;
    }), [allQuestions, questionSearch, questionStatusFilter]);


  const openEditUserModal = (user: User) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, username: user.username || '' });
  };
  
  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      const updatedData: Partial<Pick<User, 'name' | 'email' | 'role' | 'username'>> = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
      };
      if (formData.role !== 'subscriber') {
        updatedData.username = formData.username || '';
      } else {
        updatedData.username = undefined;
      }
      onEditUser(editingUser.id, updatedData);
      setEditingUser(null);
    }
  };

  const openEditQuestionModal = (question: Question) => {
    setEditingQuestion(question);
    const mufti = allUsers.find(u => u.id === question.answeredBy);
    setFormData({ 
        questionText: question.questionText, 
        answerText: question.answerText || '', 
        answeredBy: mufti?.id || '',
        category: question.category || '',
        isMuftiAnonymous: question.isMuftiAnonymous || false,
    });
  };
  
  const handleEditQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(editingQuestion){
      onEditQuestion(editingQuestion.id, { 
          questionText: formData.questionText, 
          answerText: formData.answerText, 
          answeredBy: formData.answeredBy || null,
          category: formData.category || null,
          isMuftiAnonymous: formData.isMuftiAnonymous,
      });
      setEditingQuestion(null);
    }
  }
  
  const getRoleName = (role: string) => ({'admin': 'مدير', 'mufti': 'مفتي', 'subscriber': 'مستفتي'}[role] || '');
  
  const handleAddUserSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.name || !formData.email || !formData.password) return alert("الرجاء ملء جميع الحقول.");
      // FIX: The original error was on the next line because the object didn't have 'isVerified' but the type required it.
      // I am changing the type of newUser to not include `isVerified` which matches the updated onAddUser prop type.
      const newUser: Omit<User, 'id' | 'avatarUrl' | 'isVerified'> = { 
        name: formData.name, 
        email: formData.email, 
        password: formData.password, 
        role: formData.role || 'subscriber' 
      };
      if (newUser.role !== 'subscriber') {
        newUser.username = formData.username || undefined;
      }
      onAddUser(newUser);
      setIsAddingUser(false);
      setFormData({});
  }

  const handleDeleteUser = (userId: string) => {
    if (window.confirm("هل أنت متأكد من أنك تريد حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء.")) {
      onDeleteUser(userId);
    }
  };
  
  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedData: Partial<Pick<User, 'name' | 'username' | 'password'>> = {
        name: settingsFormData.name,
        username: settingsFormData.username,
    };
    if (settingsFormData.password) {
        updatedData.password = settingsFormData.password;
    }
    onEditUser(currentUser.id, updatedData);
    alert("تم تحديث الإعدادات بنجاح!");
  };

  const handleAddCategory = () => {
    if (newCategory.trim()) {
        onAddFiqhCategory(newCategory.trim());
        setNewCategory('');
    }
  };

  const renderDashboard = () => (
    <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <StatCard title="إجمالي المستخدمين" value={stats.totalUsers} description="كل الأدوار" />
            <StatCard title="الأسئلة المعلقة" value={stats.pendingQuestions} description="بانتظار الإجابة" />
            <StatCard title="الفتاوى المنجزة" value={stats.answeredQuestions} description="تمت الإجابة عليها" />
            <StatCard title="متوسط وقت الإجابة" value={stats.avgResponse} description="منذ طرح السؤال" />
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
            <h3 className="font-bold text-slate-700 mb-2">إجراءات سريعة</h3>
            <div className="flex gap-2">
                <button onClick={() => { setActiveTab('users'); setIsAddingUser(true); }} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">إضافة مستخدم</button>
                <button onClick={() => { setActiveTab('content'); setQuestionStatusFilter('pending') }} className="px-4 py-2 text-sm bg-amber-500 text-white rounded-lg">مراجعة المعلقة</button>
            </div>
        </div>
    </div>
  );

  const renderUserManagement = () => (
    <div className="p-4 space-y-4">
        <input type="text" placeholder="ابحث عن مستخدم..." value={userSearch} onChange={e => setUserSearch(e.target.value)} className="input-field" />
         {!isAddingUser && <button onClick={() => { setIsAddingUser(true); setFormData({role: 'subscriber'}); }} className="w-full py-2 mb-4 text-white bg-indigo-600 rounded-lg font-bold hover:bg-indigo-700">إضافة مستخدم جديد</button>}
         {isAddingUser && (
             <div className="bg-indigo-50 p-4 rounded-lg shadow-md border mb-4">
                <h3 className="font-bold mb-3">إضافة مستخدم جديد</h3>
                <form onSubmit={handleAddUserSubmit} className="space-y-3">
                    <input type="text" placeholder="الاسم" onChange={e => setFormData({...formData, name: e.target.value})} className="input-field" required />
                    <input type="email" placeholder="البريد الإلكتروني" onChange={e => setFormData({...formData, email: e.target.value})} className="input-field" required />
                    <input type="password" placeholder="كلمة المرور" onChange={e => setFormData({...formData, password: e.target.value})} className="input-field" required/>
                    <select value={formData.role || 'subscriber'} onChange={e => setFormData({...formData, role: e.target.value})} className="input-field bg-white">
                        <option value="subscriber">مستفتي</option> <option value="mufti">مفتي</option> <option value="admin">مدير</option>
                    </select>
                    {(formData.role === 'admin' || formData.role === 'mufti') && (
                        <input type="text" placeholder="اسم المستخدم (اختياري)" onChange={e => setFormData({...formData, username: e.target.value})} className="input-field" />
                    )}
                    <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setIsAddingUser(false)} className="px-4 py-2 text-sm bg-slate-200 rounded-lg">إلغاء</button>
                        <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">إضافة</button>
                    </div>
                </form>
            </div>
         )}
         <div className="space-y-3">
            {filteredUsers.map(u => (
              <div key={u.id} className="bg-white p-3 rounded-lg shadow-sm border flex justify-between items-center">
                <div className="flex items-center"><img src={u.avatarUrl} alt={u.name} className="w-10 h-10 rounded-full" />
                  <div className="mr-3"><p className="font-semibold text-slate-800">{u.name}</p><p className="text-sm text-slate-500">{getRoleName(u.role)}</p></div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditUserModal(u)} className="text-slate-500 hover:text-indigo-700 p-2 rounded-full hover:bg-indigo-100"><EditIcon className="w-5 h-5"/></button>
                  {currentUser.id !== u.id && <button onClick={() => handleDeleteUser(u.id)} className="text-slate-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100"><DeleteIcon className="w-5 h-5"/></button>}
                </div>
              </div>
            ))}
          </div>
    </div>
  );

  const renderContentManagement = () => (
    <div className="p-4 space-y-4">
        <div className="flex gap-2">
            <input type="text" placeholder="ابحث في الأسئلة والأجوبة..." value={questionSearch} onChange={e => setQuestionSearch(e.target.value)} className="input-field" />
            <select value={questionStatusFilter} onChange={e => setQuestionStatusFilter(e.target.value as any)} className="input-field bg-white">
                <option value="all">الكل</option> <option value="pending">معلق</option> <option value="answered">تمت الإجابة</option>
            </select>
        </div>
        <div className="space-y-3">
            {filteredQuestions.map(q => {
                const asker = allUsers.find(u => u.id === q.askedBy);
                const mufti = q.answeredBy ? allUsers.find(u => u.id === q.answeredBy) : null;
                const askerName = q.isAnonymous 
                    ? `مستفتٍ كريم (${asker?.name || 'حساب محذوف'})` 
                    : (asker?.name || 'حساب محذوف');
                return (
                    <div key={q.id} className="bg-white p-3 rounded-lg shadow-sm border">
                        <div className="flex justify-between items-start">
                             <div>
                                <p className="text-sm text-slate-800 font-semibold">{q.questionText}</p>
                                <p className="text-xs text-slate-500">السائل: {askerName}</p>
                             </div>
                             <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                <button onClick={() => openEditQuestionModal(q)} className="text-slate-500 hover:text-indigo-700 p-2 rounded-full hover:bg-indigo-100"><EditIcon className="w-5 h-5"/></button>
                                <button onClick={() => onDeleteQuestion(q.id)} className="text-slate-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100"><DeleteIcon className="w-5 h-5"/></button>
                             </div>
                        </div>
                        {q.status === 'answered' && q.answerText && (
                            <div className="mt-2 pt-2 border-t border-slate-100">
                                <p className="text-sm text-slate-600 italic">"{q.answerText?.substring(0, 100)}..."</p>
                                <div className="flex justify-between items-center mt-1">
                                    <p className="text-xs text-indigo-700 font-medium">أجاب عليه: {mufti?.name || 'حساب محذوف'} ({q.category})</p>
                                    <div>
                                        {q.isMuftiAnonymous && <span className="text-xs font-semibold text-blue-600">(باسم اللجنة)</span>}
                                        <span className={`text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 ml-2`}>تمت الإجابة</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        {q.status === 'pending' && (
                             <div className="mt-2 pt-2 border-t border-slate-100">
                                 <span className={`text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700`}>معلق</span>
                             </div>
                        )}
                    </div>
                );
            })}
        </div>
    </div>
  );
  
  const renderSettings = () => (
    <div className="p-4 space-y-6">
        <div>
            <h3 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">تعديل الملف الشخصي</h3>
            <form onSubmit={handleSettingsSubmit} className="space-y-4 bg-white p-4 rounded-lg border">
                <div>
                    <label className="text-sm font-medium">الاسم</label>
                    <input type="text" value={settingsFormData.name} onChange={e => setSettingsFormData({...settingsFormData, name: e.target.value})} className="input-field mt-1" />
                </div>
                 <div>
                    <label className="text-sm font-medium">اسم المستخدم</label>
                    <input type="text" value={settingsFormData.username} onChange={e => setSettingsFormData({...settingsFormData, username: e.target.value})} className="input-field mt-1" />
                </div>
                <div>
                    <label className="text-sm font-medium">كلمة المرور الجديدة</label>
                    <input type="password" placeholder="اتركه فارغًا لعدم التغيير" value={settingsFormData.password} onChange={e => setSettingsFormData({...settingsFormData, password: e.target.value})} className="input-field mt-1" />
                </div>
                <div className="text-right">
                    <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">حفظ التغييرات</button>
                </div>
            </form>
        </div>
        <div>
            <h3 className="text-lg font-bold text-slate-800 mb-3 border-b pb-2">إدارة الأقسام الفقهية</h3>
            <div className="bg-white p-4 rounded-lg border">
                <div className="flex gap-2 mb-4">
                    <input type="text" value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="اسم القسم الجديد" className="input-field" />
                    <button onClick={handleAddCategory} className="px-4 py-2 bg-green-600 text-white rounded-lg flex-shrink-0">إضافة</button>
                </div>
                <div className="space-y-2">
                    {fiqhCategories.map(cat => (
                        <div key={cat} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                            <span>{cat}</span>
                            <button onClick={() => onDeleteFiqhCategory(cat)} className="text-red-500 hover:text-red-700"><DeleteIcon className="w-5 h-5"/></button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col app-container">
      <Header user={currentUser} onLogout={onLogout} />
      
      <div className="p-4 border-b border-slate-200 bg-white">
          <h2 className="text-xl font-bold text-slate-800 mb-4">لوحة تحكم المدير</h2>
          <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-lg">
              <button onClick={() => setActiveTab('dashboard')} className={`px-2 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}>اللوحة</button>
              <button onClick={() => setActiveTab('content')} className={`px-2 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === 'content' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}>المحتوى</button>
              <button onClick={() => setActiveTab('users')} className={`px-2 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === 'users' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}>المستخدمون</button>
              <button onClick={() => setActiveTab('settings')} className={`px-2 py-2 text-sm font-bold rounded-md transition-colors ${activeTab === 'settings' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}>الإعدادات</button>
          </div>
      </div>

      <div className="flex-grow overflow-y-auto">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'users' && renderUserManagement()}
        {activeTab === 'content' && renderContentManagement()}
        {activeTab === 'settings' && renderSettings()}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-lg mb-4">تعديل المستخدم</h3>
            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field"/>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-field"/>
              <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})} className="input-field bg-white">
                <option value="subscriber">مستفتي</option><option value="mufti">مفتي</option><option value="admin">مدير</option>
              </select>
              {(formData.role === 'admin' || formData.role === 'mufti') && (
                <input type="text" placeholder="اسم المستخدم (اختياري)" value={formData.username || ''} onChange={e => setFormData({...formData, username: e.target.value})} className="input-field"/>
              )}
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 bg-slate-200 rounded-lg">إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">حفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-20">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm overflow-y-auto" style={{ maxHeight: '90vh' }}>
            <h3 className="font-bold text-lg mb-4">تعديل السؤال والفتوى</h3>
            <form onSubmit={handleEditQuestionSubmit} className="space-y-4">
              <div>
                  <label className="text-sm font-medium">نص السؤال</label>
                  <textarea value={formData.questionText} onChange={e => setFormData({...formData, questionText: e.target.value})} className="input-field mt-1" rows={3}></textarea>
              </div>
              <div>
                  <label className="text-sm font-medium">نص الإجابة</label>
                  <textarea value={formData.answerText} onChange={e => setFormData({...formData, answerText: e.target.value})} className="input-field mt-1" rows={5}></textarea>
              </div>
              <div>
                  <label className="text-sm font-medium">المفتي المسؤول</label>
                  <select value={formData.answeredBy} onChange={e => setFormData({...formData, answeredBy: e.target.value})} className="input-field bg-white mt-1">
                      <option value="">لم يتم التعيين</option>
                      {allUsers.filter(u => u.role === 'mufti').map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
              </div>
               <div>
                  <label className="text-sm font-medium">التصنيف الفقهي</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as FiqhCategory})} className="input-field bg-white mt-1">
                      <option value="">لم يتم التصنيف</option>
                      {fiqhCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
              </div>
              <div>
                <div className="flex items-center mt-2 bg-slate-50 p-2 rounded-md">
                    <input type="checkbox" id="editMuftiAnonymous" 
                        checked={!!formData.isMuftiAnonymous} 
                        onChange={e => setFormData({...formData, isMuftiAnonymous: e.target.checked})} className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500" />
                    <label htmlFor="editMuftiAnonymous" className="mr-2 text-sm text-slate-700">الإجابة باسم لجنة الفتوى</label>
                </div>
              </div>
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

export default AdminView;