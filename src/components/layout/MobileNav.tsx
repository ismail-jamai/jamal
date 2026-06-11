import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { mobileNavigationItems } from '../../config/navigation';
import { cn } from '../../lib/utils';
import { useStore } from '../../store';
import { useTranslation } from '../../hooks/useTranslation';

export default function MobileNav({ onMenuToggle }: { onMenuToggle: () => void }) {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const isRTL = language === 'ar';

  return (
    <nav 
      className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 flex items-center justify-around z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {mobileNavigationItems.map((item) => {
        const Icon = item.icon;
        const label = (item as any).key ? t((item as any).key) : item.name;
        
        if (item.isMenu) {
          return (
            <button
              key="menu"
              onClick={onMenuToggle}
              className="flex flex-col items-center justify-center w-16 h-12 text-gray-500 hover:text-blue-600 transition-colors"
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        }

        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center w-16 h-12 transition-colors relative',
                isActive ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn("w-5 h-5 mb-1 transition-transform", isActive && "scale-110")} />
                <span className="text-[10px] font-medium">{label}</span>
                {isActive && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-blue-600 rounded-b-full"></span>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
