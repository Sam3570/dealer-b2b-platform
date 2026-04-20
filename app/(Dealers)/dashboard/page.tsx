"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { 
  Wallet, 
  CreditCard, 
  TrendingUp, 
  User, 
  Loader2, 
  Activity,
  ShieldCheck,
  Building2,
  Truck,
  ClipboardCheck,
  Bell,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [dealer, setDealer] = useState<any>(null);
  const [stats, setStats] = useState({
    processing: 0,
    statusUpdates: 0,
    delivery: 0,
    notifications: 0
  });
  const [loading, setLoading] = useState(true);

  // 1. Load Dealer & Initial Stats
  const loadDashboardData = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    // Fetch Dealer Profile
    const { data: dealerData } = await supabase
      .from("dealers")
      .select("*")
      .eq("user_id", userData.user.id)
      .single();

    if (dealerData) {
      setDealer(dealerData);

      // Fetch Order Counts for Metrics
      const { data: orders } = await supabase
        .from("orders")
        .select("status")
        .eq("dealer_id", dealerData.id);

      if (orders) {
        setStats({
          processing: orders.filter(o => o.status === 'pending').length,
          statusUpdates: orders.filter(o => o.status === 'approved' || o.status === 'rejected').length,
          delivery: orders.filter(o => o.status === 'shipped').length,
          notifications: 0 // Reset on load
        });
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboardData();

    // 2. Setup Real-time Listener for Dashboard Notifications
    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: dealerInfo } = await supabase
        .from("dealers")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (!dealerInfo) return;

      const channel = supabase
        .channel(`dashboard-realtime-${dealerInfo.id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `dealer_id=eq.${dealerInfo.id}`
          },
          () => {
            // Increment notification count on admin update
            setStats(prev => ({ ...prev, notifications: prev.notifications + 1 }));
          }
        )
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    };

    setupRealtime();
  }, [loadDashboardData]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-black" size={32} />
          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">
            Syncing Terminal...
          </p>
        </div>
      </div>
    );
  }

  const available = dealer.credit_limit - dealer.credit_used;
  const usagePercentage = (dealer.credit_used / dealer.credit_limit) * 100;

  return (
    <div className="space-y-10">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-100 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-black">
            Market <span className="text-zinc-300">Overview</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mt-1">
            Operational Status: <span className="text-black">Authorized Access</span>
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 border border-zinc-100 rounded-full w-fit">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">System Link Active</span>
        </div>
      </div>

      {/* PRIMARY CREDIT METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group bg-white border border-zinc-100 p-6 transition-all hover:border-black">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Approved Limit</p>
            <Wallet size={18} className="text-zinc-300 group-hover:text-black transition-colors" />
          </div>
          <h2 className="text-3xl font-light tracking-tighter">₹{dealer.credit_limit.toLocaleString()}</h2>
        </div>

        <div className="group bg-white border border-zinc-100 p-6 transition-all hover:border-black">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Utilization</p>
            <CreditCard size={18} className="text-zinc-300 group-hover:text-black transition-colors" />
          </div>
          <h2 className="text-3xl font-light tracking-tighter">₹{dealer.credit_used.toLocaleString()}</h2>
          <div className="mt-4 h-[2px] w-full bg-zinc-100">
            <div className="h-full bg-black transition-all duration-1000" style={{ width: `${usagePercentage}%` }} />
          </div>
        </div>

        <div className="group bg-black p-6 transition-all shadow-xl shadow-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Available Liquid</p>
            <Activity size={18} className="text-zinc-500" />
          </div>
          <h2 className="text-3xl font-light tracking-tighter text-white">₹{available.toLocaleString()}</h2>
          <div className="mt-4 flex items-center gap-1.5">
            <TrendingUp size={12} className="text-green-400" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-green-400">Ready for procurement</span>
          </div>
        </div>
      </div>

      {/* SECONDARY OPERATIONAL METRICS (New Functions) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Process Order", value: stats.processing, icon: ClipboardCheck, link: "/process-order" },
          { label: "Order Status", value: stats.statusUpdates, icon: Activity, link: "/order-status" },
          { label: "Delivery", value: stats.delivery, icon: Truck, link: "/delivery" },
          { label: "Notifications", value: stats.notifications, icon: Bell, link: "/notifications", highlight: stats.notifications > 0 }
        ].map((item) => (
          <Link href={item.link} key={item.label} className={`p-4 border transition-all flex flex-col justify-between h-32 group ${item.highlight ? 'bg-red-50 border-red-100' : 'bg-white border-zinc-100 hover:border-black'}`}>
            <div className="flex justify-between items-start">
              <item.icon size={20} className={item.highlight ? 'text-red-600' : 'text-zinc-300 group-hover:text-black'} />
              <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <p className={`text-2xl font-light ${item.highlight ? 'text-red-600' : 'text-black'}`}>{item.value}</p>
              <p className="text-[9px] font-black uppercase tracking-[0.1em] text-zinc-400">{item.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* DEALER TECHNICAL INFO */}
      <div className="bg-white border border-zinc-100 overflow-hidden">
        <div className="bg-zinc-50 border-b border-zinc-100 px-8 py-4 flex items-center gap-3">
          <ShieldCheck size={16} className="text-black" />
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-black">
            Authorized Account Specifications
          </h2>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
          <div className="space-y-1">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
                <User size={12} /> Account Holder
            </p>
            <p className="text-sm font-bold uppercase tracking-wider text-black border-b border-zinc-100 pb-2">
                {dealer.name}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
                <Building2 size={12} /> Registered Entity
            </p>
            <p className="text-sm font-bold uppercase tracking-wider text-black border-b border-zinc-100 pb-2">
                {dealer.shop_name}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}