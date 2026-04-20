"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Image from "next/image";

// ✅ Icons
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  Loader2,
  ArrowRight,
  AlertCircle,
  X
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!email || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setErrorMsg(error.message.includes("Invalid login credentials") 
          ? "Invalid email or password. Please try again." 
          : error.message
        );
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        setErrorMsg("User account not found.");
        return;
      }

      const { data: dealer, error: dealerError } = await supabase
        .from("dealers")
        .select("role")
        .eq("user_id", userData.user.id)
        .single();

      if (dealerError) {
        setErrorMsg("Access denied: Could not verify dealer role.");
        return;
      }

      router.push(dealer?.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setErrorMsg("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans text-black selection:bg-zinc-200">
      
      {/* LEFT SIDE: BRANDING PANEL (Minimalist Dark) */}
      <div className="relative hidden lg:flex w-1/2 bg-black overflow-hidden  justify-center p-12">
        {/* Subtle Orbital Background Elements */}
        <div className="absolute w-[500px] h-[500px] border border-white/5 rounded-full animate-[pulse_8s_infinite]" />
        <div className="absolute w-[700px] h-[700px] border border-white/5 rounded-full" />
        
        <div className="relative z-10 text-center">
          {/* Logo Placeholder - Replace /logo.png with your actual file path */}
          
          <div className="flex justify-center">
          <div className=" flex justify-center">
          <div className="w-48 h-48 relative">
            <Image
              src="/Sphere.png"
              alt="Sphere Logo"
              fill
              className="object-contain invert"
            />
          </div>
        </div>
          </div>
          
          <h1 className="text-4xl font-light text-white tracking-[0.2em] uppercase mb-2">
            Sphere
          </h1>
          <p className="text-zinc-500 tracking-[0.3em] text-xs uppercase mb-12">
            Powering What's Next
          </p>

          <div className="space-y-4 inline-block text-left">
            {[
              "Direct Distributor Access",
              "Exclusive B2B Pricing",
              "Global Tech Infrastructure",
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-zinc-400">
                <CheckCircle size={16} className="text-white" />
                <span className="text-xs font-medium tracking-wide uppercase">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="absolute bottom-8 text-zinc-600 text-[10px] tracking-widest uppercase">
          Sphere Technologies Group © 2026
        </p>
      </div>

      {/* RIGHT SIDE: LOGIN FORM */}
      <div className="flex w-full lg:w-1/2 items-center justify-center bg-white px-6 sm:px-12">
        <div className="w-full max-w-[380px]">
          
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-black mb-1">Dealer Portal</h2>
            <p className="text-zinc-500 text-sm">Secure authorization required.</p>
          </div>

          {/* ERROR POPUP */}
          {errorMsg && (
            <div className="mb-6 flex items-center gap-3 p-3 bg-zinc-50 border border-zinc-200 text-black rounded-lg animate-in fade-in slide-in-from-top-1 duration-200">
              <AlertCircle size={18} className="shrink-0 text-red-600" />
              <p className="text-xs font-medium flex-1">{errorMsg}</p>
              <button onClick={() => setErrorMsg(null)} className="hover:opacity-50">
                <X size={14} />
              </button>
            </div>
          )}

          <div className="space-y-4">
            {/* EMAIL */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" size={17} />
                <input
                  type="email"
                  placeholder="name@sphere.tech"
                  className="w-full pl-10 p-3 bg-white border border-zinc-200 rounded-lg outline-none focus:border-black transition-all text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" size={17} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 p-3 bg-white border border-zinc-200 rounded-lg outline-none focus:border-black transition-all text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="w-3.5 h-3.5 border-zinc-300 rounded accent-black"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="text-zinc-500 group-hover:text-black">Keep me signed in</span>
              </label>
              <button className="font-bold text-black hover:underline underline-offset-4">Forgot?</button>
            </div>

            {/* LOGIN BUTTON */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full mt-4 bg-black hover:bg-zinc-800 disabled:bg-zinc-400 text-white p-3.5 rounded-lg font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.99] text-sm uppercase tracking-widest"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Authorize"}
            </button>

            <p className="text-center text-[10px] text-zinc-400 uppercase tracking-widest pt-8">
              Confidential B2B Access Only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}