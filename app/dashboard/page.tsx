// =============================================================================
// PAGE DASHBOARD (/dashboard) — Hub d'accueil
// -----------------------------------------------------------------------------
// Vue d'ensemble rapide pour le commerçant :
//   · Salutation + aperçu
//   · 4 KPI cards (compteurs — PAS d'analytics qui sont sur /statistiques)
//   · Aperçu de la vitrine
//   · 3 dernières demandes (aperçu)
//   · 3 derniers produits (aperçu)
//   · Actions rapides
//   · Alertes intelligentes
//
// ⚠️ Ne duplique PAS /dashboard/statistiques (vues, clics, graphiques).
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { getDashboardData } from "@/lib/dashboard/get-dashboard-data"
import { KpiCard } from "./_components/KpiCard"
import { ShopPreview } from "./_components/ShopPreview"
import { RecentInquiries } from "./_components/RecentInquiries"
import { RecentProducts } from "./_components/RecentProducts"
import { QuickActions } from "./_components/QuickActions"
import { AlertsPanel } from "./_components/AlertsPanel"

export const instant = false

export default async function DashboardPage() {
  await connection()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const data = await getDashboardData(user.id)

  // Pas de boutique → onboarding
  if (!data) redirect("/dashboard/onboarding")

  const t = await getTranslations("dashboard.home")

  return (
    <section data-testid="dashboard-home" className="space-y-8">
      {/* --- Salutation ------------------------------------------------- */}
      <header>
        <h1 className="text-2xl font-semibold text-on-surface">
          {t("greeting")}
        </h1>
        <p className="text-sm text-on-surface-muted mt-1">
          {t("subtitle")}
        </p>
      </header>

      {/* --- Alertes ---------------------------------------------------- */}
      <AlertsPanel alerts={data.alerts} />

      {/* --- KPI cards (compteurs uniquement) --------------------------- */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label={t("kpi.totalProducts")}
          value={data.counts.productsTotal}
          href="/dashboard/produits"
        />
        <KpiCard
          label={t("kpi.publishedProducts")}
          value={data.counts.productsPublished}
          href="/dashboard/produits"
          accent="green"
        />
        <KpiCard
          label={t("kpi.unreadInquiries")}
          value={data.counts.inquiriesUnread}
          href="/dashboard/demandes"
          accent={data.counts.inquiriesUnread > 0 ? "orange" : "default"}
        />
        <KpiCard
          label={t("kpi.draftProducts")}
          value={data.counts.productsDraft}
          href="/dashboard/produits"
          accent={data.counts.productsDraft > 0 ? "orange" : "default"}
        />
      </div>

      {/* --- Aperçu vitrine --------------------------------------------- */}
      <ShopPreview shop={data.shop} />

      {/* --- 2 colonnes : Demandes + Produits récents ------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentInquiries inquiries={data.recentInquiries} />
        <RecentProducts products={data.recentProducts} />
      </div>

      {/* --- Actions rapides -------------------------------------------- */}
      <QuickActions />
    </section>
  )
}