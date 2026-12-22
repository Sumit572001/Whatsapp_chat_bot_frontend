import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronRight, PhoneCall, Ticket } from 'lucide-react';
import NyatiLogo from './NyatiLogo';

export default function Navbar({
  notifications = [],
  unreadCount = 0,
  onSelectNotification,
  onOpenTickets
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const callbackCount = notifications.filter(
    (n) => n.category === 'Callback Request' && n.status === 'Open'
  ).length;

  return (
    <header className="h-16 border-b border-stone-200 bg-white/95 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <NyatiLogo sizeClass="w-11 h-11" className="shadow-sm border-stone-200" />
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Nyati Group</h1>
          <p className="text-xs text-slate-500">WhatsApp Business Automation • Construction &amp; Real Estate</p>
        </div>
      </div>

      {/* Right Side: Live Notification Bell */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Open notifications"
          className={`relative flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
            unreadCount > 0
              ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
              : 'bg-stone-50 hover:bg-stone-100 text-slate-700 border-stone-200'
          }`}
        >
          <Bell className={`w-4 h-4 ${unreadCount > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-600'}`} />
          <span className="hidden sm:inline">
            {callbackCount > 0 ? `Callbacks (${callbackCount})` : 'Alerts'}
          </span>
          {unreadCount > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-stone-200 shadow-xl overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">Callback &amp; Query Notifications</p>
                <p className="text-[11px] text-slate-500">
                  {unreadCount > 0
                    ? `${unreadCount} pending action${unreadCount > 1 ? 's' : ''} requiring follow-up`
                    : 'No pending notifications'}
                </p>
              </div>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                  {unreadCount} Open
                </span>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No callback requests or queries yet.
                </div>
              ) : (
                notifications.slice(0, 10).map((item) => {
                  const isCallback = item.category === 'Callback Request';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        if (onSelectNotification) onSelectNotification(item.id);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-emerald-50/50 transition flex items-start gap-3 cursor-pointer"
                    >
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          isCallback
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {isCallback ? <PhoneCall className="w-4 h-4" /> : <Ticket className="w-4 h-4" />}
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {isCallback ? `Call ${item.customer_name || item.phone}` : item.subject}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${
                              item.status === 'Resolved'
                                ? 'bg-emerald-100 text-emerald-700'
                                : item.status === 'In Progress'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-emerald-700 font-medium">
                          📞 {item.phone} • #{item.ticket_number}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-2.5 border-t border-stone-200 bg-stone-50">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  if (onOpenTickets) onOpenTickets();
                }}
                className="w-full py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 border border-stone-200 text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <span>Open Queries &amp; Callbacks</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
