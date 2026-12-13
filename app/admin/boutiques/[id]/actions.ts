"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/auth/require-admin"

type ActionResult = { success: true; isActive: boolean } | { success: false; error: string }

export async function toggleShopActive(
  shopId: string,
  active: boolean
): Promise<ActionResult> {
  // 1. Garde UI (RLS vérifiera de toute façon via la RPC)
  await requireAdmin()

  // 2. Appel RPC (SECURITY DEFINER, vérifie is_platform_admin(), log audit)
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_toggle_shop_active", {
    p_shop_id: shopId,
    p_active: active,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  // 3. Revalidation
  revalidatePath("/admin/boutiques")
  revalidatePath(`/admin/boutiques/${shopId}`)
  revalidatePath("/admin")

  return { success: true, isActive: data as boolean }
}