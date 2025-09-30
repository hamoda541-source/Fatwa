import React from 'react';
import { User } from '../../types';
import { LogoutIcon } from '../icons/LogoutIcon';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  onLoginClick?: () => void;
  notificationCount?: number;
  title?: string;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, onLoginClick, notificationCount, title = 'تطبيق الفتاوى' }) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm shadow-sm p-4 flex justify-between items-center sticky top-0 z-10 border-b border-slate-200">
      {user ? (
        <>
          <div className="flex items-center">
            <div className="relative">
              <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full" />
              {notificationCount && notificationCount > 0 && (
                 <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 border-2 border-white rounded-full">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </div>
            <span className="mr-3 font-bold text-slate-800">{user.name}</span>
          </div>
          <button onClick={onLogout} className="text-slate-500 hover:text-red-600 transition-colors">
            <LogoutIcon className="w-6 h-6" />
          </button>
        </>
      ) : (
        <>
            <span className="font-bold text-lg text-indigo-700">{title}</span>
            <button onClick={onLoginClick} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
                تسجيل الدخول
            </button>
        </>
      )}
    </div>
  );
};

export default Header;