"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"

const ITEMS = [
  { key: "overview", href: "/admin", icon: "◧" },
  { key: "shops", href: "/admin/boutiques", icon: "▤" },
  { key: "users", href: "/admin/utilisateurs", icon: "◔" },
  { key: "audit", href: "/admin/audit", icon: "✎" },
] as const

export function AdminSidebar() {
  const pathname = usePathname()
  const t = useTranslations("admin.sidebar")

  function isActive(href: string): boolean {
    if (href === "/admin") return pathname === "/admin"
    return pathname.startsWith(href)
  }

  return (
    <aside className="hidden md:flex w-64 bg-slate-900 text-slate-100 flex-col flex-shrink-0">
      <div className="p-4 border-b border-slate-700">
        <p className="text-xs uppercase tracking-widest text-slate-400">Admin</p>
        <p className="text-sm font-semibold mt-1">Plateforme</p>
      </div>

      <nav className="flex-1 p-2 overflow-y-auto">
        <ul className="space-y-1">
          {ITEMS.map((item) => {
            const active = isActive(item.href)
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                    active
                      ? "bg-slate-700 text-white font-medium"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span aria-hidden="true" className="text-slate-500">
                    {item.icon}
                  </span>
                  <span>{t(item.key)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}