import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';
import { LogOut, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../store';

export default function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { settings } = useStore();
  const isRTL = settings.language === 'ar';

  useEffect(() => {
    localStorage.setItem('jamal-erp-current-route', location.pathname);
  }, [location.pathname]);

  return (
    <div 
      className="min-h-screen bg-slate-50 flex" 
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <Sidebar />
      
      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      {/* Mobile Drawer Menu */}
      <div className={`
        md:hidden fixed inset-y-0 ${isRTL ? 'left-0' : 'right-0'} w-64 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : (isRTL ? '-translate-x-full' : 'translate-x-full')}
      `}>
        <div className="p-6 h-full flex flex-col">
          <h2 className="text-xl font-bold text-gray-900 mb-6 font-sans">Menu</h2>
          <div className="space-y-2 flex-1">
            <button 
              onClick={() => { setMobileMenuOpen(false); navigate('/settings'); }}
              className="w-full flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-100 rounded-lg text-left font-medium rtl:text-right"
            >
              <Settings className="w-5 h-5 text-gray-500" />
              Settings
            </button>
            <button 
              onClick={() => { 
                setMobileMenuOpen(false); 
                toast.success('Logged out');
                navigate('/login');
              }}
              className="w-full flex items-center gap-3 p-3 text-red-600 hover:bg-red-50 rounded-lg text-left font-medium rtl:text-right"
            >
              <LogOut className="w-5 h-5 text-red-500" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className={`flex-1 flex flex-col ${isRTL ? 'md:mr-[220px]' : 'md:ml-[220px]'} min-w-0 transition-all h-screen overflow-hidden`}>
        <Header />
        
        <main className="flex-1 p-5 pb-24 md:pb-5 overflow-y-auto w-full">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
        
        <MobileNav onMenuToggle={() => setMobileMenuOpen(true)} />
      </div>
    </div>
  );
}
