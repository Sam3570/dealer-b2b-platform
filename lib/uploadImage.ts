import { supabase } from "@/lib/supabase";

export const uploadImage = async (file: File) => {
  if (!file) {
    alert("No file selected");
    return null;
  }

  const fileName = `products/${Date.now()}-${file.name}`;

  const { error } = await supabase.storage
    .from("products")
    .upload(fileName, file);

  // 🔥 DEBUG HERE
  if (error) {
    console.error("Upload error FULL:", error);
    alert(error.message);
    return null;
  }

  const { data } = supabase.storage
    .from("products")
    .getPublicUrl(fileName);

  return data.publicUrl;
};