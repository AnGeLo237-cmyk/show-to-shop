// =============================================================================
// TYPES — ADMIN PLATEFORME
// =============================================================================

export type AdminAction =
  | "shop_activated"
  | "shop_deactivated"
  | "admin_granted"
  | "admin_revoked"

export interface AdminAuditLogEntry {
  id: string
  admin_id: string | null
  action: AdminAction
  target_type: string
  target_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface PlatformAdmin {
  user_id: string
  granted_by: string | null
  granted_at: string
  revoked_at: string | null
}

export interface PlatformAdmin {
  user_id: string
  granted_by: string | null
  granted_at: string
  revoked_at: string | null
}

export interface AdminAuditLogEntry {
  id: string
  admin_id: string | null
  action: AdminAction
  target_type: string
  target_id: string | null
  metadata: Record<string, unknown>
  created_at: string
  /** Email de l'admin (dénormalisé côté requête) */
  admin_email?: string | null
}

export interface AdminShopRow {
  id: string
  name: string
  slug: string
  is_active: boolean
  created_at: string
  owner_id: string
  owner_email: string | null
  product_count: number
}

// ✅ Types de retour des RPC admin
export interface AdminUserEmail {
  id: string
  email: string
}

export interface AdminUserListRow {
  id: string
  email: string
  created_at: string
  shop_count: number
}