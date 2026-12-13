// =============================================================================
// PAGE D'ACCUEIL (/) — Landing page publique
// -----------------------------------------------------------------------------
// Page marketing publique, accessible sans authentification.
// Objectifs :
//   · Démontrer le produit (convaincre is-a.dev + futurs commerçants)
//   · Convertir en inscription (CTA vers /register)
//   · Servir de point d'entrée SEO
//
// ⚠️ Ne pas rediriger vers /dashboard même si connecté : la landing reste
//    accessible à tous. Un utilisateur connecté peut voir « Mon dashboard »
//    au lieu de « Créer ma boutique » via le composant <LandingHeader />.
// =============================================================================

import { connection } from "next/server"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { LandingHeader } from "./_components/LandingHeader"
import { LandingHero } from "./_components/LandingHero"
import { LandingHowItWorks } from "./_components/LandingHowItWorks"
import { LandingExample } from "./_components/LandingExample"
import { LandingFeatures } from "./_components/LandingFeatures"
import { LandingCta } from "./_components/LandingCta"
import { LandingFooter } from "./_components/LandingFooter"

export const instant = false

export async function generateMetadata() {
  const t = await getTranslations("landing.meta")
  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  }
}

export default async function LandingPage() {
  await connection()

  // Récupère l'utilisateur (pour adapter le header) sans rediriger
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <LandingHeader isAuthenticated={!!user} />
      <main>
        <LandingHero isAuthenticated={!!user} />
        <LandingHowItWorks />
        <LandingExample />
        <LandingFeatures />
        <LandingCta isAuthenticated={!!user} />
      </main>
      <LandingFooter />
    </div>
  )
}