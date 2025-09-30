import React from 'react';
import { LogoIcon } from './icons/LogoIcon';

interface PendingVerificationScreenProps {
  email: string | null;
  onVerify: (email: string) => void;
  onBackToLogin: () => void;
}

const PendingVerificationScreen: React.FC<PendingVerificationScreenProps> = ({ email, onVerify, onBackToLogin }) => {
  
  const handleVerification = () => {
    if (email) {
      onVerify(email);
    }
  };

  return (
    <div className="flex flex-col h-full app-container items-center justify-center p-6 text-center">
      <LogoIcon className="w-20 h-20 text-indigo-600 mb-6"/>
      <h1 className="text-3xl font-bold text-slate-800 mb-2">تفعيل الحساب</h1>
      <p className="text-slate-600 mb-4">
        تم إرسال رسالة تفعيل إلى بريدك الإلكتروني:
      </p>
      <p className="font-bold text-indigo-700 mb-8">{email}</p>
      <p className="text-sm text-slate-500 mb-8">
        الرجاء الضغط على الرابط في الرسالة لتفعيل حسابك.
      </p>
      
      <div className="w-full max-w-sm space-y-4">
        <button 
          onClick={handleVerification} 
          className="w-full btn-primary shadow"
        >
          لقد قمت بتأكيد بريدي الإلكتروني (محاكاة)
        </button>
        <button 
          onClick={onBackToLogin} 
          className="font-semibold text-indigo-600 hover:underline"
        >
          العودة إلى صفحة تسجيل الدخول
        </button>
      </div>
    </div>
  );
};

export default PendingVerificationScreen;