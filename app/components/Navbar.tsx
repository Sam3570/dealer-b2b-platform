"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const router = useRouter();

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
      
      {/* LEFT SIDE */}
      <div className="flex gap-6">
        <button onClick={() => router.push("/dashboard")}>
          Dashboard
        </button>

        <button onClick={() => router.push("/products")}>
          Products
        </button>

        <button onClick={() => router.push("/orders")}>
          Orders
        </button>
      </div>

      {/* RIGHT SIDE */}
      <button
        onClick={logout}
        className="bg-red-600 px-3 py-1 rounded"
      >
        Logout
      </button>
    </div>
  );
}