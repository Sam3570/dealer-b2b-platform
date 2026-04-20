// app/(dealer)/layout.tsx
import Sidebar from "../components/Sidebar";

export default function DealerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white font-sans text-black">
      
      {/* SIDEBAR: Fixed width with a sharp vertical border */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-zinc-100 bg-white z-50">
        <Sidebar />
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex flex-col flex-1 ml-64 min-w-0">
        
        {/* TOP NAVIGATION: Minimalist Header */}
        <header className="sticky top-0 z-40 h-16 border-b border-zinc-100 bg-white/80 backdrop-blur-md px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              Dealer Portal
            </span>
            <div className="h-4 w-[1px] bg-zinc-200" />
            <span className="text-xs font-semibold uppercase tracking-widest text-black">
              Overview
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold uppercase tracking-tighter">Verified Dealer</span>
              <span className="text-[10px] text-zinc-400 uppercase tracking-widest">Sphere Tech ID: #9921</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="p-8 lg:p-12 bg-zinc-50/50 min-h-[calc(100vh-64px)]">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        {/* SUBTLE FOOTER */}
        <footer className="px-8 py-4 border-t border-zinc-100 bg-white flex justify-between items-center">
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest">
            Sphere Technologies • Powering What's Next
          </p>
          <p className="text-[10px] text-zinc-300 uppercase tracking-widest">
            System Status: Nominal
          </p>
        </footer>
      </div>

    </div>
  );
}