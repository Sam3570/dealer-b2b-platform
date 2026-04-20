"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  Search, 
  Package, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  Filter
} from "lucide-react";

interface Order {
  id: string;
  created_at: string;
  total_amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'shipped';
  order_items: any[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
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
        .select(`*, order_items(*)`)
        .eq("dealer_id", dealer.id)
        .order("created_at", { ascending: false });

      setOrders(data || []);
    }
    setLoading(false);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'approved': return "bg-green-50 text-green-700 border-green-100";
      case 'rejected': return "bg-red-50 text-red-700 border-red-100";
      case 'shipped': return "bg-blue-50 text-blue-700 border-blue-100";
      default: return "bg-zinc-50 text-zinc-500 border-zinc-100";
    }
  };

  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-100 pb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-black">
            Order <span className="text-zinc-300">Registry</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mt-1">
            Total Transactions: <span className="text-black">{orders.length}</span>
          </p>
        </div>

        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" size={16} />
          <input 
            type="text"
            placeholder="SEARCH ORDER ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-100 py-3 pl-12 pr-4 text-[10px] font-bold tracking-widest uppercase focus:outline-none focus:border-black transition-all"
          />
        </div>
      </div>

      {/* ORDERS LIST */}
      <div className="space-y-4">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-zinc-200">
             <div className="w-4 h-4 bg-black rounded-full animate-ping mb-4" />
             <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Accessing Ledger...</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div 
              key={order.id} 
              className="group bg-white border border-zinc-100 hover:border-black transition-all p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center">
                  <Package size={20} className="text-zinc-400 group-hover:text-black transition-colors" />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-xs font-black uppercase tracking-wider">#{order.id.slice(0, 8)}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter border ${getStatusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
                    {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-12 w-full md:w-auto">
                <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 mb-0.5">Valuation</p>
                  <p className="text-lg font-light tracking-tighter text-black">₹{order.total_amount.toLocaleString()}</p>
                </div>
                <button className="p-2 border border-zinc-100 rounded-full hover:bg-black hover:text-white transition-all">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 border border-zinc-100 bg-zinc-50">
             <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">No matching records found in the current sector.</p>
          </div>
        )}
      </div>
    </div>
  );
}