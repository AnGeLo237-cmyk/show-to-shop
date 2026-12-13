"use client"

import { useTranslations } from "next-intl"
import type { DayKey, DaySchedule, OpeningHours } from "@/lib/types/shop"
import { EMPTY_OPENING_HOURS } from "@/lib/types/shop"

const DAYS: { key: DayKey; labelKey: string }[] = [
  { key: "monday",    labelKey: "monday" },
  { key: "tuesday",   labelKey: "tuesday" },
  { key: "wednesday", labelKey: "wednesday" },
  { key: "thursday",  labelKey: "thursday" },
  { key: "friday",    labelKey: "friday" },
  { key: "saturday",  labelKey: "saturday" },
  { key: "sunday",    labelKey: "sunday" },
]

export function OpeningHoursField({
  value,
  onChange,
  disabled,
}: {
  value: OpeningHours
  onChange: (v: OpeningHours) => void
  disabled?: boolean
}) {
  const t = useTranslations("dashboard.shopInfo.openingHours")
  const tDays = useTranslations("dashboard.shopInfo.openingHours.days")

  function updateDay(day: DayKey, patch: Partial<DaySchedule>) {
    onChange({
      ...value,
      [day]: { ...value[day], ...patch },
    })
  }

  // Input caché contenant le JSON pour la Server Action
  const formValue = JSON.stringify(value)

  return (
    <div className="space-y-3">
      <span className="block text-sm font-medium text-on-surface">
        {t("label")}
      </span>

      {/* Input hidden qui transporte le JSON */}
      <input type="hidden" name="opening_hours" value={formValue} />

      <div className="space-y-2 rounded-lg border border-border p-3 bg-surface-muted">
        {DAYS.map(({ key, labelKey }) => {
          const day = value[key]
          return (
            <div
              key={key}
              className="flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="w-24 font-medium text-on-surface">
                {tDays(labelKey)}
              </span>

              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={!day.closed}
                  onChange={(e) =>
                    updateDay(key, {
                      closed: !e.target.checked,
                      open: !e.target.checked ? "" : day.open || "09:00",
                      close: !e.target.checked ? "" : day.close || "18:00",
                    })
                  }
                  disabled={disabled}
                />
                <span className="text-xs text-on-surface-muted">
                  {t("open")}
                </span>
              </label>

              {!day.closed && (
                <>
                  <select
                    value={day.open}
                    onChange={(e) => updateDay(key, { open: e.target.value })}
                    disabled={disabled}
                    className="px-2 py-1 rounded border border-border bg-surface text-xs"
                  >
                    {generateHours().map((h) => (
                      <option key={`open-${h}`} value={h}>{h}</option>
                    ))}
                  </select>
                  <span className="text-xs text-on-surface-muted">
                    {t("to")}
                  </span>
                  <select
                    value={day.close}
                    onChange={(e) => updateDay(key, { close: e.target.value })}
                    disabled={disabled}
                    className="px-2 py-1 rounded border border-border bg-surface text-xs"
                  >
                    {generateHours().map((h) => (
                      <option key={`close-${h}`} value={h}>{h}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function generateHours(): string[] {
  const hours: string[] = []
  for (let h = 0; h < 24; h++) {
    for (const m of ["00", "30"]) {
      hours.push(`${String(h).padStart(2, "0")}:${m}`)
    }
  }
  return hours
}