import React from 'react';
import { Bell, Globe } from 'lucide-react';
import { useStore, Language } from '../../store';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useTranslation } from '../../hooks/useTranslation';

export default function Header() {
  const { notifications, updateSettings } = useStore();
  const { t, language } = useTranslation();
  const navigate = useNavigate();

  const handleLogout = () => {
    toast.success(t('logoutSuccess'));
    setTimeout(() => {
      navigate('/login');
    }, 1000);
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const isRTL = language === 'ar';

  const handleLanguageChange = (newLang: Language) => {
    updateSettings({ language: newLang });
    toast.success(t('languageChanged'));
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-5 w-full z-10 sticky top-0 shrink-0">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-64 hidden sm:block">
          <input 
            type="text" 
            placeholder={t('searchPlaceholder')} 
            className="w-full bg-gray-100 border-none outline-none rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 text-gray-900 placeholder:text-gray-500 rtl:text-right"
          />
        </div>
      </div>

      <div className={cn("flex items-center gap-4", isRTL ? "mr-auto ml-0" : "ml-auto")}>
        <div className="flex items-center gap-2 mr-2">
          <Globe className="w-4 h-4 text-gray-400 shrink-0" />
          <select 
            value={language} 
            onChange={(e) => handleLanguageChange(e.target.value as Language)}
            className="text-[11px] bg-transparent border-none outline-none font-medium cursor-pointer"
          >
            <option value="en">EN</option>
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
        </div>

        <button 
          onClick={() => navigate('/notifications')}
          className="p-2 hover:bg-gray-100 rounded text-gray-600 relative transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
             <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
              {unreadCount}
             </span>
          )}
        </button>

        <button 
          onClick={handleLogout}
          className="bg-red-50 text-red-600 px-3 py-1.5 rounded text-xs font-semibold hover:bg-red-100 transition-colors"
        >
          {t('logout')}
        </button>
      </div>
    </header>
  );
}
