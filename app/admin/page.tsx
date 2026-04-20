"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { 
  Bell, PackageCheck, XCircle, Clock, 
  Box, CreditCard, User, Activity 
} from "lucide-react";

export default function AdminPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const router = useRouter();
  
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  useEffect(() => {
    checkAdmin();

    const channel = supabase
      .channel("orders-channel")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          toast("INBOUND TRANSMISSION", {
            description: `New request: ID #${payload.new.id.slice(0, 8)}`,
            icon: <Bell size={14} className="animate-pulse text-white" />,
            action: { label: "Refresh", onClick: () => loadOrders() }
          });
          loadOrders();
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [filter]);

  const checkAdmin = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      router.push("/login");
      return;
    }

    const { data: dealer } = await supabase
      .from("dealers")
      .select("role")
      .eq("user_id", userData.user.id)
      .single();

    if (dealer?.role !== "admin") {
      router.push("/dashboard");
    } else {
      loadOrders();
    }
  };

  const loadOrders = async () => {
    let query = supabase
      .from("orders")
      .select(`
        *,
        dealers ( id, name, shop_name, credit_limit, credit_used ),
        order_items ( 
          quantity, 
          price, 
          products ( name, stock ) 
        )
      `);

    if (filter === "pending") query = query.eq("status", "pending");
    if (filter === "approved") query = query.eq("status", "approved");
    if (filter === "rejected") query = query.eq("status", "rejected");
    
    if (filter === "old") {
        query = query.order("created_at", { ascending: true });
    } else {
        query = query.order("created_at", { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      toast.error("DATA RETRIEVAL FAULT", { description: error.message });
    } else {
      setOrders(data || []);
    }
  };

const updateStatus = async (order: any, status: string) => {
  const actionId = `${order.id}-${status}`;
  setLoadingAction(actionId);

  const toastId = toast.loading(`Processing ${status}...`);

  let error;

  if (status === "approved") {
    // ✅ Updated parameter name to match the new SQL function
    const res = await supabase.rpc("approve_order", {
      p_order_id: order.id 
    });
    console.log("RPC RESPONSE:", res);
    error = res.error;
  } 
  else {
    const res = await supabase
      .from("orders")
      .update({ status: "rejected" })
      .eq("id", order.id);

    error = res.error;
  }

  if (error) {
    toast.error(error.message, { id: toastId });
    setLoadingAction(null);
    return;
  }

  toast.success("Updated successfully", { id: toastId });
  setLoadingAction(null);
  loadOrders(); 
};

  return (
    <div className="space-y-10">
      <div className="border-b border-zinc-100 pb-6">
        <h1 className="text-3xl font-black uppercase tracking-tight text-black">
          Order <span className="text-zinc-300">Pipeline</span>
          <span className="ml-4 text-[10px] text-zinc-400 font-mono">/ {filter || 'all_records'}</span>
        </h1>
      </div>

      <div className="grid gap-6">
        {orders.length === 0 ? (
           <div className="py-20 text-center border-2 border-dashed border-zinc-100 rounded-xl">
              <p className="text-zinc-400 uppercase text-xs font-bold tracking-widest">No matching transmissions found</p>
           </div>
        ) : (
          orders.map((o) => {
            const availableCredit = (o.dealers?.credit_limit || 0) - (o.dealers?.credit_used || 0);
            
            return (
              <div key={o.id} className="bg-white border border-zinc-100 group hover:border-black transition-all">
                <div className="bg-zinc-50 border-b border-zinc-100 px-6 py-3 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Box size={14} className="text-zinc-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">ID: {o.id.slice(0, 12)}</span>
                  </div>
                  <div className={`px-3 py-1 text-[9px] font-bold uppercase tracking-widest border ${
                    o.status === 'approved' ? 'bg-white border-black text-black' : 
                    o.status === 'rejected' ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-zinc-200 text-zinc-400'
                  }`}>
                    {o.status}
                  </div>
                </div>

                <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 space-y-2">
                        <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Dealer Profile</p>
                        <p className="text-sm font-bold uppercase">{o.dealers?.name || "Unknown Entity"}</p>
                        <p className="text-xs text-zinc-500 italic">{o.dealers?.shop_name}</p>
                        <div className="pt-2">
                           <p className="text-[8px] font-bold text-zinc-400 uppercase">Credit Availability</p>
                           <p className={`text-xs font-mono font-bold ${availableCredit < o.total_amount ? 'text-red-500' : 'text-green-600'}`}>
                              ₹{availableCredit.toLocaleString()}
                           </p>
                        </div>
                    </div>

                    <div className="lg:col-span-5 border-l border-zinc-50 pl-8">
                        <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-3">Manifest & Inventory</p>
                        {o.order_items?.map((item: any, i: number) => {
                            const isStockLow = (item.products?.stock || 0) <= 0;
                            return (
                                <div key={i} className="text-[11px] flex justify-between items-center mb-2">
                                    <div className="flex flex-col">
                                       <span className={isStockLow ? "text-red-500 font-bold" : "text-zinc-800"}>
                                          {item.products?.name} x{item.quantity}
                                       </span>
                                       {isStockLow && (
                                          <span className="text-[8px] text-red-600 font-black uppercase">Out of Stock</span>
                                       )}
                                    </div>
                                    <span className={isStockLow ? "text-zinc-300 line-through" : "font-mono"}>
                                       ₹{(item.price * item.quantity).toLocaleString()}
                                    </span>
                                </div>
                            );
                        })}
                        <div className="mt-4 pt-2 border-t border-zinc-100 flex justify-between">
                           <span className="text-[10px] font-bold uppercase">Total Order Value</span>
                           <span className="text-sm font-black">₹{o.total_amount.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="lg:col-span-3 flex flex-col gap-2 justify-center">
                        {o.status === 'pending' && (
                            <>
                                <button 
                                  onClick={() => updateStatus(o, 'approved')} 
                                  disabled={loadingAction === `${o.id}-approved`}
                                  className="bg-black text-white text-[10px] font-bold py-3 uppercase tracking-widest hover:bg-zinc-800 transition-colors disabled:opacity-50"
                                >
                                  Authorize Release
                                </button>
                                <button 
                                  onClick={() => updateStatus(o, 'rejected')} 
                                  disabled={loadingAction === `${o.id}-rejected`}
                                  className="border border-zinc-200 text-zinc-400 text-[10px] font-bold py-3 uppercase tracking-widest hover:border-black hover:text-black transition-all disabled:opacity-50"
                                >
                                  Deny Request
                                </button>
                            </>
                        )}
                        {o.status !== 'pending' && (
                           <div className="text-center py-4 bg-zinc-50 rounded border border-zinc-100">
                              <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-tighter">Processed on</p>
                              <p className="text-[10px] font-mono">{new Date(o.updated_at).toLocaleDateString()}</p>
                           </div>
                        )}
                    </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}