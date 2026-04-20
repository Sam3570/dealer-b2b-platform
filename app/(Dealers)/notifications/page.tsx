"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  Bell, 
  CircleAlert, 
  CheckCircle, 
  Package, 
  Clock,
  ArrowRight,
  Trash2
} from "lucide-react";

interface Notification {
  id: string;
  created_at: string;
  title: string;
  message: string;
  type: 'update' | 'alert' | 'success';
  is_read: boolean;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    // This logic assumes you have a 'notifications' table. 
    // If not, you can derive these from the 'orders' table updates.
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    setNotifications(data || []);
    setLoading(false);
  };

  const markAllAsRead = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userData.user.id);

    setNotifications(notifications.map(n => ({ ...n, is_read: true })));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-black">
            Alert <span className="text-zinc-300">Center</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mt-1">
            System Logs & Order Updates
          </p>
        </div>

        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={markAllAsRead}
            className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-black transition-colors flex items-center gap-2"
          >
            Mark all as read <CheckCircle size={14} />
          </button>
        )}
      </div>

      {/* NOTIFICATION LIST */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Syncing Feed...</p>
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((n) => (
            <div 
              key={n.id} 
              className={`group relative p-6 border transition-all flex items-start gap-6 ${
                n.is_read ? 'bg-white border-zinc-100' : 'bg-zinc-50 border-black shadow-sm'
              }`}
            >
              {/* Icon Logic */}
              <div className="mt-1">
                {n.type === 'success' ? <CheckCircle className="text-green-500" size={18} /> :
                 n.type === 'alert' ? <CircleAlert className="text-red-500" size={18} /> :
                 <Package className="text-zinc-400" size={18} />}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-black">
                    {n.title}
                  </h3>
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-tighter flex items-center gap-1">
                    <Clock size={10} /> {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed max-w-xl">
                  {n.message}
                </p>
              </div>

              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-4">
                <button className="text-zinc-300 hover:text-red-500 transition-colors">
                  <Trash2 size={14} />
                </button>
                <button className="text-zinc-300 hover:text-black transition-colors">
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Unread Indicator */}
              {!n.is_read && (
                <div className="absolute top-0 right-0 w-2 h-2 bg-black" />
              )}
            </div>
          ))
        ) : (
          <div className="py-32 text-center border border-dashed border-zinc-200 bg-zinc-50/30 rounded-lg">
            <Bell size={32} className="mx-auto text-zinc-200 mb-4" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">No new transmissions</h3>
            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mt-2">Your notification log is currently clear.</p>
          </div>
        )}
      </div>

      {/* TECH FOOTER */}
      <div className="pt-12 flex justify-center">
        <div className="px-6 py-2 border border-zinc-100 rounded-full flex items-center gap-4">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-zinc-400">
                End of Stream // Sphere Secure Channel
            </span>
        </div>
      </div>
    </div>
  );
}