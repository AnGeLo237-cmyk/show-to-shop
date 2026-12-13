// =============================================================================
// IMAGE UPLOADER — Composant réutilisable
// -----------------------------------------------------------------------------
// Affiche un aperçu de l'image actuelle (ou d'un placeholder), permet de
// sélectionner un fichier, et compresse automatiquement le fichier choisi.
//
// Le fichier compressé remplace celui de l'input via DataTransfer, ce qui
// garantit que le formulaire parent soumet bien la version compressée, sans
// avoir à gérer un state supplémentaire.
//
// Usage :
//   <ImageUploader
//     name="logo"
//     currentUrl={shop?.logo_url}
//     label="Logo de la boutique"
//     aspectRatio="square"
//   />
// =============================================================================

"use client"

import { useRef, useState, type ChangeEvent } from "react"
import { compressImage, validateImageFile } from "@/lib/utils/compress-image"

interface ImageUploaderProps {
  name: string
  currentUrl?: string | null
  label: string
  aspectRatio?: "square" | "wide"
  required?: boolean
  /** ✅ NOUVEAU — notifie le parent du fichier compressé pour injection */
  onCompressed?: (file: File | null) => void
}

export function ImageUploader({
  name,
  currentUrl,
  label,
  aspectRatio = "square",
  required = false,
  onCompressed,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null)
  const [compressing, setCompressing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setError(null)
    const validation = await validateImageFile(file, 10)
    if (!validation.ok) {
      setError(validation.reason)
      if (inputRef.current) inputRef.current.value = ""
      onCompressed?.(null)
      return
    }

    setCompressing(true)
    try {
      const compressed = await compressImage(file)
      const fileToUpload =
        compressed instanceof File
          ? compressed
          : new File(
              [compressed],
              file.name.replace(/\.[^.]+$/, ".webp"),
              { type: "image/webp" }
            )

      // DataTransfer pour l'input (utile pour les formulaires natifs)
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(fileToUpload)
      if (inputRef.current) inputRef.current.files = dataTransfer.files

      // ✅ Callback pour injection manuelle dans Server Actions
      onCompressed?.(fileToUpload)
      setPreview(URL.createObjectURL(fileToUpload))
    } catch (err) {
      console.error("Erreur de compression détaillée :", err)
      setError("La compression de l'image a échoué. Essayez une autre image.")
      if (inputRef.current) inputRef.current.value = ""
      onCompressed?.(null)
    } finally {
      setCompressing(false)
    }
  }

  const dimensions = 120

  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <label style={{ fontSize: "0.9rem", fontWeight: 500 }}>{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div
          style={{
            width: dimensions,
            height: aspectRatio === "square" ? dimensions : 80,
            border: "1px dashed #ccc",
            borderRadius: 8,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#fafafa",
            flexShrink: 0,
          }}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Aperçu" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: "0.75rem", color: "#999" }}>Aucune</span>
          )}
        </div>
        <div style={{ display: "grid", gap: "0.25rem" }}>
          <input
            ref={inputRef}
            type="file"
            name={name}
            accept="image/*"
            required={required && !currentUrl}
            onChange={handleChange}
            disabled={compressing}
            style={{ fontSize: "0.85rem" }}
          />
          {compressing && (
            <span style={{ fontSize: "0.75rem", color: "#666" }}>Compression en cours…</span>
          )}
          {error && (
            <span role="alert" style={{ fontSize: "0.75rem", color: "crimson" }}>{error}</span>
          )}
          <span style={{ fontSize: "0.7rem", color: "#888" }}>
            JPG, PNG ou WebP — compressé automatiquement en WebP.
          </span>
        </div>
      </div>
    </div>
  )
}