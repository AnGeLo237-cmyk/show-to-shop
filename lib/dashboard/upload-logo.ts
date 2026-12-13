// =============================================================================
// UPLOAD LOGO — Helper réutilisable (création + édition)
// -----------------------------------------------------------------------------
// L'image est déjà compressée côté client (ImageUploader). Ce helper
// se contente de l'uploader vers shop-assets/{shopId}/logo.webp et de
// retourner l'URL publique.
//
// `upsert: true` : réécrit le logo existant sans erreur.
// =============================================================================

import type { SupabaseClient } from "@supabase/supabase-js"

export async function uploadShopLogo(
  supabase: SupabaseClient,
  shopId: string,
  file: File
): Promise<{ url: string } | { error: string }> {
  const path = `${shopId}/logo.webp`

  const { error: uploadError } = await supabase.storage
    .from("shop-assets")
    .upload(path, file, {
      contentType: "image/webp",
      upsert: true,
    })

  if (uploadError) return { error: uploadError.message }

  const { data } = supabase.storage.from("shop-assets").getPublicUrl(path)
  if (!data?.publicUrl) return { error: "URL publique introuvable" }

  // ✅ Cache-busting : ajoute ?v=timestamp pour forcer le rechargement
  const urlWithCacheBust = `${data.publicUrl}?v=${Date.now()}`

  return { url: urlWithCacheBust }
}