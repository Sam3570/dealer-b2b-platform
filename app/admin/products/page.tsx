"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/uploadImage";
import { 
  Plus, 
  ImagePlus, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  X,
  PackagePlus
} from "lucide-react";

export default function AdminProductsPage() {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Feedback States
  const [status, setStatus] = useState<{ type: 'error' | 'success', msg: string } | null>(null);

  const handleImage = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    setStatus(null);

    if (!name || !price || !file) {
      setStatus({ type: 'error', msg: "Mandatory fields missing: Name, Price, and Asset Image required." });
      return;
    }

    setLoading(true);

    try {
      // 🖼 Upload image
      const imageUrl = await uploadImage(file);

      if (!imageUrl) {
        setStatus({ type: 'error', msg: "Asset upload failed. Check storage permissions." });
        setLoading(false);
        return;
      }

      // 💾 Save product
      const { error } = await supabase.from("products").insert([
        {
          name,
          description: desc,
          price: Number(price),
          stock: Number(stock || 0),
          image_url: imageUrl,
        },
      ]);

      if (error) {
        console.error("DB Error:", error);
        setStatus({ type: 'error', msg: `Registry Error: ${error.message}` });
      } else {
        setStatus({ type: 'success', msg: "Product successfully initialized in registry." });
        // Reset Form
        setName("");
        setDesc("");
        setPrice("");
        setStock("");
        setFile(null);
        setPreview(null);
      }
    } catch (err) {
      setStatus({ type: 'error', msg: "Internal system error during deployment." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      
      {/* HEADER */}
      <div className="border-b border-zinc-100 pb-6">
        <h1 className="text-3xl font-black uppercase tracking-tight text-black flex items-center gap-3">
          <PackagePlus size={28} />
          Product <span className="text-zinc-300">Registry</span>
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 mt-2">
          Terminal ID: Admin-01 // Inventory Deployment
        </p>
      </div>

      {/* FEEDBACK BANNER */}
      {status && (
        <div className={`p-4 rounded-lg flex items-center gap-3 border animate-in fade-in slide-in-from-top-2 duration-300 ${
          status.type === 'error' 
            ? 'bg-red-50 border-red-100 text-red-800' 
            : 'bg-zinc-900 border-black text-white'
        }`}>
          {status.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} className="text-white" />}
          <p className="text-xs font-bold uppercase tracking-wider flex-1">{status.msg}</p>
          <button onClick={() => setStatus(null)}><X size={14} /></button>
        </div>
      )}

      <div className="bg-white border border-zinc-100 p-8 space-y-6">
        
        {/* IMAGE UPLOAD SECTION */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">
            Product Visual Asset *
          </label>
          <label className="group relative border-2 border-dashed border-zinc-100 rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer hover:border-black transition-all overflow-hidden bg-zinc-50/50">
            {preview ? (
              <>
                <img src={preview} className="h-full w-full object-contain p-4 z-10" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                  <span className="text-white text-[10px] font-bold uppercase tracking-widest">Replace Asset</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-3 text-zinc-400 group-hover:text-black transition-colors">
                <ImagePlus size={32} strokeWidth={1.5} />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Upload System Image</span>
              </div>
            )}
            <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files && handleImage(e.target.files[0])} />
          </label>
        </div>

        {/* DATA INPUTS */}
        <div className="grid gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Product Designation</label>
            <input
              placeholder="E.G. QUANTUM PROCESSOR X1"
              className="w-full p-4 bg-white border border-zinc-100 rounded-lg outline-none focus:border-black transition-all text-sm font-medium placeholder:text-zinc-300 uppercase tracking-wide"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Technical Specifications</label>
            <textarea
              placeholder="ENTER PRODUCT DETAILS..."
              rows={3}
              className="w-full p-4 bg-white border border-zinc-100 rounded-lg outline-none focus:border-black transition-all text-sm font-medium placeholder:text-zinc-300 resize-none"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Unit Price (INR)</label>
              <input
                type="number"
                placeholder="0.00"
                className="w-full p-4 bg-white border border-zinc-100 rounded-lg outline-none focus:border-black transition-all text-sm font-bold"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Inventory Count</label>
              <input
                type="number"
                placeholder="QTY"
                className="w-full p-4 bg-white border border-zinc-100 rounded-lg outline-none focus:border-black transition-all text-sm font-bold"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-black hover:bg-zinc-800 disabled:bg-zinc-200 text-white p-4 rounded-lg font-bold transition-all flex items-center justify-center gap-3 active:scale-[0.99] text-xs uppercase tracking-[0.2em] mt-4"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <>
              <Plus size={18} />
              Deploy to Inventory
            </>
          )}
        </button>

      </div>
    </div>
  );
}