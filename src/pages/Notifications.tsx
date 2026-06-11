import React, { useMemo } from 'react';
import { useStore } from '../store';
import { Bell, Check, Trash2, FileText, ShoppingBag, CreditCard, Crosshair } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export default function Notifications() {
  const store = useStore();
  const navigate = useNavigate();

  const notifications = useMemo(() => {
    return [...store.notifications].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [store.notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    store.markAllNotificationsRead();
    toast.success('All marked as read');
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'order': return <ShoppingBag className="w-4 h-4 text-blue-500" />;
      case 'credit': return <CreditCard className="w-4 h-4 text-orange-500" />;
      case 'document': return <FileText className="w-4 h-4 text-indigo-500" />;
      case 'withdrawal': return <Crosshair className="w-4 h-4 text-green-500" />;
      default: return <Bell className="w-4 h-4 text-gray-400" />;
    }
  };

  const handleAction = (n: any) => {
    store.markNotificationRead(n.id);
    if (n.link) {
      navigate(n.link);
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-sm max-w-4xl mx-auto pt-2 pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            Notification Center
            {unreadCount > 0 && <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{unreadCount}</span>}
          </h1>
          <p className="text-xs text-gray-500 mt-1">Review alerts, updates, and system warnings.</p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
             <button onClick={handleMarkAllRead} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
               <Check className="w-4 h-4" /> Mark all read
             </button>
          )}
          <button onClick={() => navigate('/settings')} className="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-700 shadow-sm">
            Preferences
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col overflow-hidden min-h-[500px]">
        {notifications.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-gray-400">
             <Bell className="w-12 h-12 mb-3 opacity-20" />
             <p className="font-bold">You're all caught up!</p>
             <p className="text-xs">No pending notifications available.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 flex-1 overflow-y-auto">
            {notifications.map(n => (
              <div key={n.id} className={cn("p-4 flex gap-4 transition-colors hover:bg-gray-50", !n.read ? "bg-blue-50/30" : "bg-white")}>
                 <div className="mt-1 bg-white border border-gray-200 shadow-sm w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                    {getIcon(n.type)}
                 </div>
                 <div className="flex-1 cursor-pointer" onClick={() => handleAction(n)}>
                    <div className="flex justify-between items-start mb-0.5">
                      <div className="font-bold text-gray-900 text-sm flex items-center gap-2">
                        {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>}
                        {n.title}
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium shrink-0">{new Date(n.date).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-gray-600 max-w-2xl">{n.description}</p>
                 </div>
                 <div className="flex flex-col items-end justify-center gap-2 shrink-0 pl-4 border-l border-transparent">
                   {!n.read && <button onClick={(e) => { e.stopPropagation(); store.markNotificationRead(n.id); }} className="text-[10px] uppercase font-bold text-blue-600 hover:text-blue-800">Mark Read</button>}
                   <button onClick={(e) => { e.stopPropagation(); store.deleteNotification(n.id); toast.success('Deleted'); }} className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4"/></button>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
