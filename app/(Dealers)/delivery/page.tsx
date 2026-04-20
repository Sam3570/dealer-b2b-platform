"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  Truck, 
  MapPin, 
  Calendar, 
  PackageCheck, 
  ChevronRight,
  Navigation,
  Loader2
} from "lucide-react";

interface DeliveryOrder {
  id: string;
  created_at: string;
  status: string;
  total_amount: number;
  // Assuming these fields exist or will be added to your orders table
  tracking_number?: string;
  estimated_delivery?: string;
}

export default function DeliveryPage() {
  const [deliveries, setDeliveries] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const fetchDeliveries = async () => {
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
        .select("*")
        .eq("dealer_id", dealer.id)
        .eq("status", "shipped") // Only show items currently being delivered
        .order("created_at", { ascending: false });

      setDeliveries(data || []);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-black">
            Logistics <span className="text-zinc-300">Hub</span>
          </h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mt-1">
            Active Consignments: <span className="text-black">{deliveries.length}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-3 px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-full">
          <Navigation size={14} className="text-blue-500 animate-pulse" />
          <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Fleet Tracking Active</span>
        </div>
      </div>

      {/* DELIVERY CARDS */}
      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center border border-dashed border-zinc-200">
            <Loader2 className="animate-spin text-zinc-300 mb-4" size={32} />
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Syncing Logistics Data...</p>
          </div>
        ) : deliveries.length > 0 ? (
          deliveries.map((item) => (
            <div key={item.id} className="bg-white border border-zinc-100 group hover:border-black transition-all overflow-hidden">
              <div className="flex flex-col lg:flex-row">
                
                {/* Status Column */}
                <div className="p-6 lg:w-72 bg-zinc-50 flex flex-col justify-center items-center lg:items-start border-b lg:border-b-0 lg:border-r border-zinc-100">
                  <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm mb-4">
                    <Truck size={24} className="text-black" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black">In Transit</p>
                  <p className="text-[9px] font-bold text-zinc-400 uppercase mt-1">Order #{item.id.slice(0, 8)}</p>
                </div>

                {/* Info Column */}
                <div className="flex-1 p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                      <MapPin size={12} /> Dispatch Origin
                    </p>
                    <p className="text-sm font-bold uppercase text-black">Main Distribution Center</p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed uppercase">Sphere Tech Park, Sector 4</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                      <Calendar size={12} /> Estimated Arrival
                    </p>
                    <p className="text-sm font-bold uppercase text-black">
                      {item.estimated_delivery ? new Date(item.estimated_delivery).toLocaleDateString() : "Calculating..."}
                    </p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed uppercase tracking-tighter">Subject to local transit conditions</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                      <PackageCheck size={12} /> Consignment Value
                    </p>
                    <p className="text-lg font-light tracking-tighter text-black">₹{item.total_amount.toLocaleString()}</p>
                    <button className="text-[9px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 transition-colors">
                      Download Waybill
                    </button>
                  </div>
                </div>

                {/* Action Button */}
                <button className="p-6 bg-zinc-50 lg:bg-white flex items-center justify-center border-t lg:border-t-0 border-zinc-100 group-hover:bg-black group-hover:text-white transition-all">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-32 text-center border border-dashed border-zinc-200 bg-zinc-50/50">
            <Truck size={40} className="mx-auto text-zinc-200 mb-6" />
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400">No active deliveries detected</h3>
            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-300 mt-2">All orders have been fulfilled or are awaiting processing.</p>
          </div>
        )}
      </div>
    </div>
  );
}