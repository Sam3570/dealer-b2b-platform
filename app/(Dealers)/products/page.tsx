"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { 
  ShoppingCart, 
  Loader2, 
  AlertCircle, 
  X, 
  Database,
  Search,
  LogOut,
  Bell,
  Filter
} from "lucide-react";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [qtyMap, setQtyMap] = useState<any>({});
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState<{ type: 'error' | 'success', msg: string } | null>(null);

  const router = useRouter();

  // 1. Fetch Categories
  const fetchCategories = useCallback(async () => {
    const { data } = await supabase.from("products").select("category");
    if (data) {
      const uniqueCats = Array.from(new Set(data.map(p => p.category?.toUpperCase() || "UNCATEGORIZED")));
      setCategories(["ALL", ...uniqueCats]);
    }
  }, []);

  // 2. Fetch Products with Filters
  const fetchProducts = useCallback(async () => {
    let query = supabase.from("products").select("*").order('name');
    
    if (selectedCategory !== "ALL") {
      query = query.ilike('category', selectedCategory);
    }

    if (searchTerm.trim()) {
      query = query.ilike('name', `%${searchTerm}%`);
    }

    const { data } = await query;
    setProducts(data || []);
    setInitialLoading(false);
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedCategory, fetchProducts]);

  // 3. Real-Time Status Alerts
  useEffect(() => {
    const setupRealtime = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data: dealer } = await supabase
        .from("dealers")
        .select("id")
        .eq("user_id", userData.user.id)
        .single();

      if (!dealer) return;

      const channel = supabase
        .channel(`dealer-notifs-${dealer.id}`)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `dealer_id=eq.${dealer.id}` }, 
        (payload) => {
          const newStatus = payload.new.status;
          const orderId = payload.new.id.toString().slice(-4);
          if (newStatus === 'approved') {
            setStatus({ type: 'success', msg: `ORDER #${orderId} APPROVED: STOCK UPDATED.` });
          } else if (newStatus === 'rejected') {
            setStatus({ type: 'error', msg: `ORDER #${orderId} REJECTED.` });
          }
        })
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    };
    setupRealtime();
  }, []);

  // 4. Procurement Logic
  const placeOrder = async (product: any) => {
    const qty = qtyMap[product.id] || 1;
    setStatus(null);
    if (qty <= 0) return setStatus({ type: 'error', msg: "Invalid quantity." });

    setLoadingId(product.id);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: dealer } = await supabase.from("dealers").select("*").eq("user_id", userData.user?.id).single();

      const total = qty * product.price;
      if (dealer.credit_used + total > dealer.credit_limit) {
        setStatus({ type: 'error', msg: "Credit threshold exceeded." });
        setLoadingId(null);
        return;
      }

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert([{ dealer_id: dealer.id, total_amount: total, status: 'pending' }])
        .select().single();

      if (orderError) throw orderError;

      await supabase.from("order_items").insert([{
        order_id: order.id,
        product_id: product.id,
        quantity: qty,
        price: product.price,
      }]);

      setStatus({ type: 'success', msg: `Procurement Request #${order.id.toString().slice(-4)} Sent.` });
      fetchProducts();
    } catch (err) {
      setStatus({ type: 'error', msg: "System fault during procurement." });
    } finally {
      setLoadingId(null);
    }
  };

  if (initialLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <Loader2 className="animate-spin text-zinc-200" size={40} />
    </div>
  );

  return (
    <div className="space-y-8">
      {/* HEADER & FILTERS */}
      <div className="flex flex-col gap-6 border-b border-zinc-100 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-6">
            <h1 className="text-3xl font-black uppercase tracking-tight text-black">
              Asset <span className="text-zinc-300">Catalog</span>
            </h1>
            <div className="relative w-full sm:w-80 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-black transition-colors" size={14} />
              <input 
                type="text"
                placeholder="SEARCH ASSETS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 py-3 pl-10 pr-4 text-[10px] font-bold uppercase tracking-widest focus:outline-none focus:border-black focus:bg-white transition-all outline-none"
              />
            </div>
          </div>
          
          <div className="min-h-[46px] w-full md:w-auto md:min-w-[380px]">
            {status && (
              <div className={`p-3 border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${status.type === 'error' ? 'bg-red-600 border-red-700 text-white' : 'bg-black border-black text-white'}`}>
                {status.type === 'error' ? <AlertCircle size={16} /> : <Bell size={16} className="animate-bounce" />}
                <p className="text-[10px] font-bold uppercase tracking-wider flex-1">{status.msg}</p>
                <button onClick={() => setStatus(null)}><X size={14} /></button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 mr-4 text-zinc-400">
            <Filter size={12} />
            <span className="text-[9px] font-black uppercase tracking-widest">Filters:</span>
          </div>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all border ${selectedCategory === cat ? "bg-black border-black text-white" : "border-zinc-200 text-zinc-400 hover:border-zinc-400 hover:text-black"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-zinc-100 border border-zinc-100">
        {products.map((p) => {
          const currentQty = qtyMap[p.id] !== undefined ? qtyMap[p.id] : 1;
          const isOutOfStock = p.stock <= 0;

          return (
            <div key={p.id} className="bg-white p-6 flex flex-col group transition-all hover:bg-zinc-50/50">
              <div className="aspect-square w-full mb-6 relative overflow-hidden bg-zinc-50 border border-zinc-100 flex items-center justify-center p-8 group-hover:border-zinc-300 transition-colors">
                {p.image_url ? <img src={p.image_url} alt={p.name} className="object-contain max-h-full transition-all duration-500 group-hover:scale-110" /> : <Database size={32} className="text-zinc-200" />}
                {isOutOfStock && <div className="absolute top-2 right-2 bg-red-600 px-2 py-1"><p className="text-[8px] font-bold text-white uppercase">Depleted</p></div>}
              </div>

              <div className="space-y-1 mb-6">
                <h2 className="font-bold text-sm uppercase tracking-tight text-black line-clamp-1">{p.name}</h2>
                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-2">{p.category || "General"}</p>
                <p className="text-xs text-zinc-500 line-clamp-2 min-h-[2.5rem] leading-relaxed">{p.description}</p>
              </div>

              <div className="mt-auto space-y-4">
                <div className="flex items-end justify-between border-b border-zinc-100 pb-2">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Unit Price</span>
                    <span className="text-lg font-light tracking-tighter">₹{p.price.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">In-Stock</span>
                    <p className={`text-xs font-bold ${p.stock < 10 ? 'text-red-600' : 'text-black'}`}>{p.stock} Units</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={currentQty === 0 ? "" : currentQty}
                    onChange={(e) => setQtyMap({ ...qtyMap, [p.id]: e.target.value === "" ? 0 : parseInt(e.target.value) })}
                    className="w-16 p-2.5 bg-zinc-50 border border-zinc-200 rounded text-xs font-bold focus:border-black outline-none transition-all"
                  />
                  <button
                    onClick={() => placeOrder(p)}
                    disabled={loadingId === p.id || isOutOfStock}
                    className="flex-1 bg-black hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-400 text-white p-2.5 rounded font-bold flex items-center justify-center gap-2 transition-all text-[10px] uppercase tracking-[0.2em]"
                  >
                    {loadingId === p.id ? <Loader2 className="animate-spin" size={14} /> : <><ShoppingCart size={14} />{isOutOfStock ? 'Depleted' : 'Procure'}</>}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}