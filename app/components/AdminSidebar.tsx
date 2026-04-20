"use client";

import Link from "next/link";
import { 
  LayoutDashboard, 
  Package, 
  LogOut, 
  Bell, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  History,
  Activity,
  ChevronRight,
  Shield
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentFilter = searchParams.get("filter") || "all";

  const [pendingCount, setPendingCount] = useState(0);
  const [productCount, setProductCount] = useState(0);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const loadCounts = async () => {
    // Sync Pending Orders
    const { count: pndCount } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");
    setPendingCount(pndCount || 0);

    // Sync Inventory Count
    const { count: prodCount } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true });
    setProductCount(prodCount || 0);
  };

  useEffect(() => {
    loadCounts();

    const channel = supabase
      .channel("sidebar-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload: any) => {
          if (payload.eventType === "INSERT" && payload.new.status === "pending") {
            setPendingCount((prev) => prev + 1);
          }
          if (payload.eventType === "UPDATE") {
            if (payload.old?.status === "pending" && payload.new.status !== "pending") {
              setPendingCount((prev) => Math.max(prev - 1, 0));
            }
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // Helper for active link styling
  const isActive = (path: string, filter?: string) => {
    if (filter) return pathname === path && currentFilter === filter;
    return pathname === path && !searchParams.get("filter");
  };

  const navLinkClass = (active: boolean) => `
    group flex items-center justify-between px-4 py-2.5 transition-all duration-200
    ${active 
      ? "bg-white text-black font-bold shadow-[4px_0_0_0_#000_inset]" 
      : "text-zinc-500 hover:text-white hover:bg-zinc-800/50"}
  `;

  return (
    <div className="h-screen w-64 bg-black border-r border-zinc-800 text-white fixed left-0 top-0 p-0 flex flex-col">
      
      {/* BRAND SECTION */}
      <div className="p-8 border-b border-zinc-900">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white flex items-center justify-center rounded-sm">
            <Shield className="text-black" size={18} />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-[0.3em]">Sphere</h1>
            <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Admin Terminal</p>
          </div>
        </div>
      </div>

      {/* PRIMARY NAVIGATION */}
      <div className="flex-1 overflow-y-auto py-6 space-y-8">
        
        {/* SECTION: SYSTEM */}
        <div>
          <p className="px-8 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-4">Core Systems</p>
          <nav className="space-y-1">
            <Link href="/admin" className={navLinkClass(isActive("/admin"))}>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
                <LayoutDashboard size={16} /> Order Pipeline
              </div>
              <ChevronRight size={12} className={isActive("/admin") ? "opacity-100" : "opacity-0"} />
            </Link>

            <Link href="/admin/products" className={navLinkClass(isActive("/admin/products"))}>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
                <Package size={16} /> Asset Registry
              </div>
              <span className="text-[9px] font-bold bg-zinc-800 px-2 py-0.5 rounded-full text-zinc-400">
                {productCount}
              </span>
            </Link>
          </nav>
        </div>

        {/* SECTION: PIPELINE FILTERS */}
        <div>
          <div className="px-8 flex items-center justify-between mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600">Pipeline Filters</p>
            {pendingCount > 0 && (
              <div className="relative">
                <Bell size={12} className="text-red-500 animate-bounce" />
                <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              </div>
            )}
          </div>
          <nav className="space-y-1">
            <Link href="/admin?filter=pending" className={navLinkClass(isActive("/admin", "pending"))}>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
                <Clock size={16} className={pendingCount > 0 ? "text-red-500" : ""} /> Pending Review
              </div>
              {pendingCount > 0 && (
                <span className="text-[9px] font-black bg-red-600 text-white px-2 py-0.5">
                  {pendingCount}
                </span>
              )}
            </Link>

            <Link href="/admin?filter=approved" className={navLinkClass(isActive("/admin", "approved"))}>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
                <CheckCircle2 size={16} /> Authorized
              </div>
            </Link>

            <Link href="/admin?filter=rejected" className={navLinkClass(isActive("/admin", "rejected"))}>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
                <XCircle size={16} /> Terminated
              </div>
            </Link>

            <Link href="/admin?filter=old" className={navLinkClass(isActive("/admin", "old"))}>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
                <History size={16} /> Historical Archive
              </div>
            </Link>
          </nav>
        </div>
      </div>

      {/* FOOTER: SYSTEM STATUS & LOGOUT */}
      <div className="p-6 bg-zinc-950 border-t border-zinc-900 space-y-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">System Link: Active</span>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-2 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-red-500 hover:bg-red-500/10 transition-all rounded"
        >
          <LogOut size={16} /> Finalize Session
        </button>
      </div>

    </div>
  );
}