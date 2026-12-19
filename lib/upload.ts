const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY

/** Uploads an image to ImgBB and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  if (!IMGBB_KEY) throw new Error("Image upload is not configured (NEXT_PUBLIC_IMGBB_API_KEY).")
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG or WebP).")
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be smaller than 5 MB.")
  const fd = new FormData()
  fd.append("image", file)
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: fd })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json?.data?.url) throw new Error("Upload failed. Please try another image.")
  return json.data.url as string
}
