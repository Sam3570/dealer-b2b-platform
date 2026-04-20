"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Settings, 
  LogOut,
  Truck,
  ClipboardCheck,
  Activity,
  Bell,
  Menu,
  X
} from "lucide-react";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Package }, 
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Process Order", href: "/process-order", icon: ClipboardCheck },
  { name: "Order Status", href: "/order-status", icon: Activity },
  { name: "Delivery", href: "/delivery", icon: Truck },
  { name: "Notification", href: "/notifications", icon: Bell },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [hasNotification, setHasNotification] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: dealer } = await supabase
        .from("dealers")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (!dealer) return;

      const channel = supabase
        .channel(`sidebar-updates-${dealer.id}`)
        .on('postgres_changes', { 
            event: 'UPDATE', 
            schema: 'public', 
            table: 'orders', 
            filter: `dealer_id=eq.${dealer.id}` 
          }, 
          (payload) => {
            if (payload.new.status !== payload.old.status) {
              setHasNotification(true);
            }
          }
        )
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    };

    setupRealtime();
  }, []);

  useEffect(() => {
    if (pathname === "/notifications") setHasNotification(false);
    setIsMobileOpen(false); // Close mobile menu on route change
  }, [pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* MOBILE HEADER */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-zinc-100 px-6 py-4 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 border-2 border-black rounded-full flex items-center justify-center">
            <div className="w-1 h-1 bg-black rounded-full animate-pulse" />
          </div>
          <span className="font-black text-[10px] uppercase tracking-[0.2em]">Sphere</span>
        </div>
        <button 
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2 text-black hover:bg-zinc-100 rounded-md transition-colors"
        >
          {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* MOBILE OVERLAY */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* SIDEBAR CONTAINER */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-50 w-72 bg-white border-r border-zinc-100 flex flex-col transition-transform duration-300 ease-in-out
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        
        {/* BRANDING (Desktop) */}
        <div className="hidden lg:flex px-8 pt-10 pb-12 items-center gap-3 shrink-0">
          <div className="relative flex items-center justify-center w-8 h-8 border border-black rounded-full">
            <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-[0.25em] leading-none">Sphere</h1>
            <p className="text-[8px] text-zinc-400 uppercase tracking-widest mt-1">Technologies</p>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto pt-4 lg:pt-0">
          <p className="px-8 text-[9px] font-bold text-zinc-400 uppercase tracking-[0.3em] mb-4">
            Operations
          </p>
          
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const isNotification = item.name === "Notification" && hasNotification;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative flex items-center gap-4 px-8 py-3.5 transition-all group
                    ${isActive ? "text-black bg-zinc-50" : "text-zinc-400 hover:text-black hover:bg-zinc-50/50"}
                  `}
                >
                  {isActive && (
                    <div className="absolute left-0 w-1 h-1/2 bg-black rounded-r-full" />
                  )}
                  
                  <div className="relative">
                    <item.icon 
                      size={18} 
                      className={`${isActive ? "text-black" : "group-hover:text-black"}`} 
                    />
                    {isNotification && (
                      <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                      </span>
                    )}
                  </div>
                  
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em]">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* FOOTER */}
        <div className="px-8 py-8 border-t border-zinc-100 shrink-0 bg-white">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-4 w-full text-zinc-400 hover:text-red-600 transition-colors group"
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Terminate Session</span>
          </button>
        </div>
      </div>
    </>
  );
}