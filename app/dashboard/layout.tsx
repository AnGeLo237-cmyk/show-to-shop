// =============================================================================
// LAYOUT DASHBOARD (/dashboard/*)
// -----------------------------------------------------------------------------
// 1. Force le rendu dynamique (lit cookies de session)
// 2. Charge l'utilisateur (redirige /login si absent)
// 3. Charge la boutique (null si pas encore créée)
// 4. Charge le compteur de demandes non lues (pour le badge sidebar)
// 5. Enveloppe le rendu dans ShopThemeProvider :
//    · couleur principale via --primary
//    · classe .dark selon theme_mode
//    · cleanup au démontage (pas de contamination entre pages)
// 6. Deux cas :
//    a. Boutique absente → layout minimal (onboarding, sans thème custom)
//    b. Boutique présente → layout complet (Sidebar + Header + thème)
//
// ⚠️ `instant = false` couvre tout le sous-arbre /dashboard/* :
//    plus besoin de le répéter sur chaque page.
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { ShopThemeProvider } from "@/components/providers/ShopThemeProvider"

export const instant = false

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // --- 1. Charge la boutique (null si pas encore créée) ---------------------
  // On utilise maybeSingle() pour un retour propre (null) sans erreur.
  // Le Promise.all précédent était inutile (l'une des branches était
  // Promise.resolve(null)) et retardait inutilement. On simplifie.
  const { data: shop } = await supabase
    .from("shops")
    .select("id, name, slug, logo_url, primary_color, theme_mode")
    .eq("owner_id", user.id)
    .maybeSingle()

  // --- 2. Cas (a) : pas encore de boutique → layout minimal (onboarding) ----
  // Pas de ShopThemeProvider ici : la boutique n'existe pas, donc pas de
  // couleur ni de mode à appliquer. Les variables CSS par défaut de
  // globals.css prennent le relais. C'est volontaire et cohérent.
  if (!shop) {
    return <>{children}</>
  }

  // --- 3. Cas (b) : boutique présente → compteur de non-lues ----------------
  // Cette requête dépend de shop.id, donc séquentielle (rapide, indexée).
  const { count: unreadInquiries } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("shop_id", shop.id)
    .eq("is_read", false)

  // --- 4. Rendu complet avec thème ------------------------------------------
  // 🎨 ShopThemeProvider applique :
  //    · --primary = shop.primary_color (style inline sur <html>)
  //    · .dark = (shop.theme_mode === "dark" || système en dark)
  //    · cleanup au démontage (removeProperty + remove("dark"))
  //
  // ⚠️ Pas de `key` nécessaire : les dépendances [themeMode, primaryColor]
  //    du useEffect interne déclenchent la ré-exécution quand les props
  //    changent (cas du router.refresh() après modification dans les
  //    paramètres). Un brief flash de <1ms peut survenir entre le cleanup
  //    et le nouveau setProperty — imperceptible.
  return (
    <ShopThemeProvider
      themeMode={shop.theme_mode}
      primaryColor={shop.primary_color}
    >
      <div className="min-h-screen flex bg-surface-muted text-on-surface">
        <Sidebar
          shopName={shop.name}
          shopSlug={shop.slug}
          shopLogoUrl={shop.logo_url}
          unreadInquiries={unreadInquiries ?? 0}
        />

        <div className="flex-1 min-w-0 md:ml-0">
          <header className="hidden md:block bg-surface border-b border-border px-6 py-3">
            <p className="text-sm text-on-surface-muted truncate">
              Espace commerçant — {shop.name}
            </p>
          </header>

          <main id="main-content" tabIndex={-1} className="p-4 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </ShopThemeProvider>
  )
}