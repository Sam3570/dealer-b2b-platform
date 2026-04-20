"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  Activity, 
  Clock, 
  CheckCircle2, 
  Truck, 
  AlertCircle,
  Search,
  ChevronRight
} from "lucide-react";

interface Order {
  id: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected' | 'shipped';
  total_amount: number;
}

export default function OrderStatusPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchOrderStatus();
  }, []);

  const fetchOrderStatus = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data: dealer } = await supabase
      .from("dealers")
      .select("id")
      .eq("user_id", userData.user.id)
      .single();

    if (dealer) {
      const { data } = await supabase
        .from("orders")
        .select("id, created_at, status, total_amount")
        .eq("dealer_id", dealer.id)
        .order("created_at", { ascending: false });

      setOrders(data || []);
    }
    setLoading(false);
  };

  const filteredOrders = filter === "all" 
    ? orders 
    : orders.filter(o => o.status === filter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={16} className="text-zinc-400" />;
      case 'approved': return <CheckCircle2 size={16} className="text-green-500" />;
      case 'shipped': return <Truck size={16} className="text-blue-500" />;
      case 'rejected': return <AlertCircle size={16} className="text-red-500" />;
      default: return <Activity size={16} />;
    }
  };

  return (
    <div className="space-y-8">
      {/* HEADER & FILTER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-100 pb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-black">
            Live <span className="text-zinc-300">Status</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mt-1">
            Real-time Pipeline Monitoring
          </p>
        </div>

        <div className="flex bg-zinc-50 p-1 border border-zinc-100 rounded-lg">
          {["all", "pending", "approved", "shipped"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest transition-all rounded-md ${
                filter === s ? "bg-white text-black shadow-sm" : "text-zinc-400 hover:text-black"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* STATUS TIMELINE */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white border border-zinc-100 p-6 flex items-center justify-between group hover:border-black transition-all">
              <div className="flex items-center gap-8">
                {/* Visual Status Indicator */}
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                    order.status === 'approved' ? 'bg-green-50 border-green-100' : 
                    order.status === 'shipped' ? 'bg-blue-50 border-blue-100' : 'bg-zinc-50 border-zinc-100'
                  }`}>
                    {getStatusIcon(order.status)}
                  </div>
                  {order.status === 'pending' && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-zinc-200"></span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest">Order ID: {order.id.slice(0, 8)}</h3>
                  <div className="flex items-center gap-4 mt-1">
                    <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-[0.1em]">
                      Initiated: {new Date(order.created_at).toLocaleDateString()}
                    </p>
                    <span className="w-1 h-1 bg-zinc-200 rounded-full" />
                    <p className={`text-[9px] font-black uppercase tracking-[0.1em] ${
                      order.status === 'rejected' ? 'text-red-500' : 'text-black'
                    }`}>
                      Current Node: {order.status}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                 <div className="text-right hidden sm:block">
                    <p className="text-[9px] font-black uppercase text-zinc-400">Value</p>
                    <p className="text-sm font-bold tracking-tighter">₹{order.total_amount.toLocaleString()}</p>
                 </div>
                 <ChevronRight size={16} className="text-zinc-300 group-hover:text-black transition-all group-hover:translate-x-1" />
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center border border-dashed border-zinc-200 rounded-lg">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">No active signals found for this status.</p>
          </div>
        )}
      </div>
    </div>
  );
}