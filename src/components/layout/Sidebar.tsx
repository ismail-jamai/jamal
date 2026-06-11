import React from 'react';
import { NavLink } from 'react-router-dom';
import { navigationItems } from '../../config/navigation';
import { cn } from '../../lib/utils';
import { useStore } from '../../store';
import { useTranslation } from '../../hooks/useTranslation';

export default function Sidebar() {
  const { notifications } = useStore();
  const { t, language } = useTranslation();
  const unreadCount = notifications.filter(n => !n.read).length;
  const isRTL = language === 'ar';

  return (
    <aside className={cn(
      "hidden md:flex flex-col w-[220px] bg-[#111827] border-r border-[#374151] text-[#9ca3af] transition-all z-20 h-screen fixed top-0 text-[13px] tracking-tight",
      isRTL ? "right-0 border-l border-r-0" : "left-0"
    )}>
      <div className="p-4 mb-2">
        <div className="text-white font-bold text-lg tracking-tight flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-xs">
            J
          </div>
          JAMAL ERP
        </div>
        <div className="text-[10px] opacity-50 mt-1">Supplier Dashboard v2.4</div>
      </div>
      
      <div className="flex-1 overflow-y-auto overflow-x-hidden pb-4 scrollbar-hide">
        <nav className="flex-1 space-y-0.5 flex flex-col h-full">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const label = (item as any).key ? t((item as any).key) : item.name;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'px-4 py-2 flex items-center gap-3 cursor-pointer transition-all',
                    item.key === 'settings' && 'mt-auto',
                    isActive
                       ? 'bg-blue-600 text-white font-semibold'
                      : 'hover:bg-[#1f2937] hover:text-white'
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
                {item.key === 'notifications' && unreadCount > 0 && (
                  <span className={cn(
                    "bg-red-500 text-white text-[10px] px-1.5 rounded-full font-semibold",
                    isRTL ? "mr-auto ml-0" : "ml-auto"
                  )}>
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-gray-800 flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-full bg-gray-600 shrink-0 border border-gray-500"></div>
        <div className="text-xs text-white truncate leading-tight">
          Ahmed Ibrahim<br/>
          <span className="text-gray-500 text-[10px]">Admin Account</span>
        </div>
      </div>
    </aside>
  );
}
