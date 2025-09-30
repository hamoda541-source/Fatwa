import React, { useState } from 'react';
import { LogoIcon } from './icons/LogoIcon';

interface RegisterScreenProps {
  onRegister: (name: string, email: string, password: string) => void;
  onNavigateLogin: () => void;
  onBack: () => void;
  error: string | null;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ onRegister, onNavigateLogin, onBack, error }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email && password) {
      onRegister(name, email, password);
    }
  };

  return (
    <div className="flex flex-col h-full app-container">
      <div className="p-4 flex justify-start">
            <button onClick={onBack} className="text-indigo-600 font-semibold flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1 transform scale-x-[-1]" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 15.707a1 1 0 010-1.414L6.414 10l3.879-3.879a1 1 0 10-1.414-1.414l-4.586 4.586a1 1 0 000 1.414l4.586 4.586a1 1 0 001.414 0z" clipRule="evenodd" />
                </svg>
                رجوع
          </button>
        </div>
      <div className="flex-grow flex flex-col items-center justify-center p-6 text-center -mt-16">
        <LogoIcon className="w-20 h-20 text-indigo-600 mb-6"/>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">إنشاء حساب جديد</h1>
        <p className="text-slate-600 mb-8">انضم إلى مجتمعنا.</p>
        
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="الاسم الكامل"
            required
            className="input-field"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="البريد الإلكتروني"
            required
            className="input-field"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            required
            className="input-field"
          />
           {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="w-full btn-primary shadow">
            إنشاء حساب
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-600">
          لديك حساب بالفعل؟{' '}
          <button onClick={onNavigateLogin} className="font-semibold text-indigo-600 hover:underline">
            سجل الدخول
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterScreen;