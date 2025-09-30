import React from 'react';
import { LogoIcon } from './icons/LogoIcon';

const SplashScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-indigo-600 text-white text-center p-8">
      <style>{`
        @keyframes subtle-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-subtle-float {
          animation: subtle-float 6s ease-in-out infinite;
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in-1 { animation: fade-in 1.5s ease-out forwards; }
        .fade-in-2 { animation: fade-in 1.5s 0.5s ease-out forwards; opacity: 0; }
        .fade-in-3 { animation: fade-in 1.5s 1s ease-out forwards; opacity: 0; }
      `}</style>

      <div className="animate-subtle-float">
        <LogoIcon className="w-32 h-32 mb-6 fade-in-1" />
      </div>
      
      <h1 className="text-4xl font-bold mb-4 fade-in-2">
        برنامج "استفتهم"
      </h1>
      <p className="text-lg text-indigo-100 fade-in-3">
        برعاية المجمع الفقهي العراقي
      </p>
    </div>
  );
};

export default SplashScreen;