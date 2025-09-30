import React, { useState, useMemo, useEffect } from 'react';
import { User, Role, Question, FiqhCategory, DEFAULT_FIQH_CATEGORIES } from './types';
import { USERS, QUESTIONS } from './data/mockData';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import SubscriberView from './components/views/SubscriberView';
import MuftiView from './components/views/MuftiView';
import AdminView from './components/views/AdminView';
import Header from './components/shared/Header';
import QuestionCard from './components/shared/QuestionCard';
import SplashScreen from './components/SplashScreen';
import { FiqhIcon } from './components/FiqhIcon';
import PendingVerificationScreen from './components/PendingVerificationScreen';

type Screen = 'main' | 'login' | 'register' | 'pendingVerification';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(USERS);
  const [questions, setQuestions] = useState<Question[]>(QUESTIONS);
  const [fiqhCategories, setFiqhCategories] = useState<FiqhCategory[]>(() => [...DEFAULT_FIQH_CATEGORIES]);
  const [currentScreen, setCurrentScreen] = useState<Screen>('main');
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<FiqhCategory | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);
  
  const handleLogin = (identifier: string, password_unused: string) => {
    const user = users.find((u) => 
        u.email.toLowerCase() === identifier.toLowerCase() ||
        (u.username && u.username.toLowerCase() === identifier.toLowerCase())
    );
    if (user) {
      if (!user.isVerified) {
        setError('حسابك غير مفعل. الرجاء التحقق من بريدك الإلكتروني لتفعيل الحساب.');
        setPendingVerificationEmail(user.email);
        setCurrentScreen('pendingVerification');
        return;
      }
      setCurrentUser(user);
      setCurrentScreen('main');
      setError(null);
    } else {
      setError('البريد الإلكتروني أو اسم المستخدم أو كلمة المرور غير صحيحة.');
    }
  };
  
  const handleRegister = (name: string, email: string, password_unused: string) => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        setError("هذا البريد الإلكتروني مستخدم بالفعل.");
        return;
    }
    const newUser: User = {
        id: `u${Date.now()}`,
        name,
        email,
        password: password_unused,
        role: 'subscriber',
        avatarUrl: `https://picsum.photos/seed/u${Date.now()}/100/100`,
        isVerified: false, 
    };
    setUsers(prev => [...prev, newUser]);
    setPendingVerificationEmail(email);
    setCurrentScreen('pendingVerification');
    setError(null);
  }

  const handleVerifyAccount = (email: string) => {
    setUsers(prevUsers => prevUsers.map(user => 
      user.email.toLowerCase() === email.toLowerCase() ? { ...user, isVerified: true } : user
    ));
    setPendingVerificationEmail(null);
    setCurrentScreen('login');
    // You might want to show a success message on the login screen
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentScreen('main');
  };
  
  const addUser = (user: Omit<User, 'id' | 'avatarUrl' | 'isVerified'>) => {
      if (users.some(u => u.email.toLowerCase() === user.email.toLowerCase())) {
          alert("هذا البريد الإلكتروني مستخدم بالفعل.");
          return;
      }
      if (user.username && users.some(u => u.username && u.username.toLowerCase() === user.username.toLowerCase())) {
        alert("اسم المستخدم هذا مستخدم بالفعل.");
        return;
      }
      const newUser: User = {
        ...user,
        id: `u${Date.now()}`,
        avatarUrl: `https://picsum.photos/seed/u${Date.now()}/100/100`,
        isVerified: true, // Users added by admin are verified by default
      };
      setUsers(prev => [...prev, newUser]);
  }
  
  const editUser = (userId: string, updatedData: Partial<Pick<User, 'name' | 'email' | 'role' | 'username' | 'password'>>) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    if (updatedData.email && updatedData.email.toLowerCase() !== targetUser.email.toLowerCase()) {
        if (users.some(u => u.id !== userId && u.email.toLowerCase() === updatedData.email?.toLowerCase())) {
            alert("هذا البريد الإلكتروني مستخدم بالفعل.");
            return;
        }
    }

    if (updatedData.username && updatedData.username.toLowerCase() !== (targetUser.username || '').toLowerCase()) {
         if (users.some(u => u.id !== userId && u.username && u.username.toLowerCase() === updatedData.username?.toLowerCase())) {
            alert("اسم المستخدم هذا مستخدم بالفعل.");
            return;
        }
    }
    
    let updatedUser: User | null = null;
    setUsers(prevUsers =>
      prevUsers.map(user => {
        if (user.id === userId) {
          updatedUser = { ...user, ...updatedData };
          return updatedUser;
        }
        return user;
      })
    );
    
    if (currentUser && currentUser.id === userId && updatedUser) {
        setCurrentUser(updatedUser);
    }
  };

  const addQuestion = (questionText: string, isAnonymous: boolean) => {
    if (!currentUser) return;
    const newQuestion: Question = {
      id: `q${Date.now()}`,
      questionText,
      answerText: null,
      status: 'pending',
      askedBy: currentUser.id,
      answeredBy: null,
      createdAt: new Date().toISOString(),
      answeredAt: null,
      category: null,
      isAnonymous: isAnonymous,
      isMuftiAnonymous: false,
    };
    setQuestions(prev => [newQuestion, ...prev]);
  };
  
  const answerQuestion = (questionId: string, answerText: string, category: FiqhCategory, isMuftiAnonymous: boolean) => {
      if(!currentUser || currentUser.role !== 'mufti') return;
      setQuestions(prev => prev.map(q => 
          q.id === questionId ? { ...q, answerText, status: 'answered', answeredBy: currentUser.id, answeredAt: new Date().toISOString(), category, isMuftiAnonymous } : q
      ));
  };
  
  const editQuestion = (questionId: string, updatedData: Partial<Pick<Question, 'questionText' | 'answerText' | 'answeredBy' | 'category' | 'isMuftiAnonymous'>>) => {
     const questionToEdit = questions.find(q => q.id === questionId);
     if (!questionToEdit) return;

     if (currentUser?.role === 'subscriber') {
        if (questionToEdit.askedBy !== currentUser.id || questionToEdit.status !== 'pending') {
            alert("لا يمكنك تعديل هذا السؤال إلا إذا كان معلقًا.");
            return;
        }
        if (Object.keys(updatedData).length !== 1 || !updatedData.questionText) {
             alert("غير مصرح لك بإجراء هذا التعديل.");
             return;
        }
     }

     setQuestions(prevQuestions =>
      prevQuestions.map(q =>
        q.id === questionId ? { ...q, ...updatedData } : q
      )
    );
  }

  const deleteQuestion = (questionId: string) => {
      if(!currentUser || currentUser.role !== 'admin') return;
      setQuestions(prev => prev.filter(q => q.id !== questionId));
  };

  const deleteUser = (userId: string) => {
      if(!currentUser || currentUser.role !== 'admin' || userId === currentUser.id) return;
      setUsers(prev => prev.filter(u => u.id !== userId));
  };
  
  const addFiqhCategory = (category: FiqhCategory) => {
    if (fiqhCategories.find(c => c.toLowerCase() === category.toLowerCase())) {
        alert("هذا القسم موجود بالفعل.");
        return;
    }
    setFiqhCategories(prev => [...prev, category]);
  };

  const deleteFiqhCategory = (category: FiqhCategory) => {
    if (questions.some(q => q.category === category)) {
        alert("لا يمكن حذف هذا القسم لأنه يحتوي على أسئلة مرتبطة به.");
        return;
    }
    setFiqhCategories(prev => prev.filter(c => c !== category));
  };
  
  const publicQuestions = useMemo(() => questions.filter(q => q.status === 'answered'), [questions]);

  if (showSplash) {
      return <SplashScreen />;
  }

  const renderScreen = () => {
      switch(currentScreen) {
          case 'login':
              return <LoginScreen onLogin={handleLogin} onNavigateRegister={() => { setCurrentScreen('register'); setError(null); }} onBack={() => setCurrentScreen('main')} error={error} />;
          case 'register':
              return <RegisterScreen onRegister={handleRegister} onNavigateLogin={() => { setCurrentScreen('login'); setError(null); }} onBack={() => setCurrentScreen('main')} error={error} />;
          case 'pendingVerification':
              return <PendingVerificationScreen email={pendingVerificationEmail} onVerify={handleVerifyAccount} onBackToLogin={() => setCurrentScreen('login')} />;
          case 'main':
          default:
              if (!currentUser) {
                return (
                    <div className="h-full flex flex-col app-container">
                        <Header user={null} onLoginClick={() => setCurrentScreen('login')} onLogout={()=>{}} />
                        <div className="flex-grow overflow-y-auto p-4">
                            {!selectedCategory ? (
                                <>
                                    <h1 className="text-2xl font-bold text-slate-800 p-2 mb-4 text-center">الأقسام الفقهية</h1>
                                    <div className="grid grid-cols-2 gap-4 animate-fade-in">
                                        {fiqhCategories.map((category, index) => (
                                            <button 
                                                key={category} 
                                                onClick={() => setSelectedCategory(category)} 
                                                className="p-4 bg-white border rounded-xl shadow-sm text-center text-indigo-700 font-bold hover:bg-indigo-50 transition-all hover:shadow-md hover:-translate-y-1 flex flex-col items-center justify-center gap-2"
                                                style={{ animationDelay: `${index * 50}ms`}}
                                            >
                                                <FiqhIcon category={category} className="w-8 h-8 text-indigo-500" />
                                                <span>{category}</span>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="animate-fade-in">
                                    <div className="flex items-center mb-4">
                                        <button onClick={() => setSelectedCategory(null)} className="text-indigo-600 font-semibold flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1 transform scale-x-[-1]" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10.293 15.707a1 1 0 010-1.414L6.414 10l3.879-3.879a1 1 0 10-1.414-1.414l-4.586 4.586a1 1 0 000 1.414l4.586 4.586a1 1 0 001.414 0z" clipRule="evenodd" />
                                            </svg>
                                            رجوع
                                        </button>
                                        <h1 className="text-2xl font-bold text-slate-800 mr-4">{selectedCategory}</h1>
                                    </div>
                                    {publicQuestions.filter(q => q.category === selectedCategory).map((q, index) => <div key={q.id} className="animate-fade-in" style={{ animationDelay: `${index * 70}ms`}}><QuestionCard question={q} users={users} /></div>)}
                                </div>
                            )}
                        </div>
                    </div>
                );
              }

              switch (currentUser.role) {
                case 'subscriber':
                  return <SubscriberView currentUser={currentUser} questions={questions} onAskQuestion={addQuestion} onLogout={handleLogout} users={users} onEditQuestion={editQuestion} fiqhCategories={fiqhCategories} />;
                case 'mufti':
                  return <MuftiView currentUser={currentUser} questions={questions} onAnswerQuestion={answerQuestion} onLogout={handleLogout} users={users} fiqhCategories={fiqhCategories} />;
                case 'admin':
                  return <AdminView 
                            currentUser={currentUser} 
                            allUsers={users} 
                            allQuestions={questions}
                            fiqhCategories={fiqhCategories}
                            onDeleteQuestion={deleteQuestion} 
                            onDeleteUser={deleteUser} 
                            onLogout={handleLogout} 
                            onAddUser={addUser}
                            onEditUser={editUser}
                            onEditQuestion={editQuestion}
                            onAddFiqhCategory={addFiqhCategory}
                            onDeleteFiqhCategory={deleteFiqhCategory}
                         />;
                default:
                    setCurrentUser(null);
                    return null;
              }
      }
  }

  return (
    <div className="bg-slate-200 min-h-screen flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md mx-auto bg-white rounded-none sm:rounded-3xl shadow-2xl overflow-hidden h-screen sm:h-[800px] flex flex-col">
        {renderScreen()}
      </div>
    </div>
  );
};

export default App;