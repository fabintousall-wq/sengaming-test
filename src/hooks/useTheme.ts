import { useEffect, useState } from "react"

export type ThemePreference = "dark" | "light" | "system"

const STORAGE_KEY = "sengaming-theme"

function resolveTheme(preference: ThemePreference) {
  if (preference !== "system") return preference
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === "light" || saved === "system" || saved === "dark"
      ? saved
      : "dark"
  })

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(preference)
      document.documentElement.style.colorScheme = resolveTheme(preference)
    }

    apply()
    window.localStorage.setItem(STORAGE_KEY, preference)
    media.addEventListener("change", apply)
    return () => media.removeEventListener("change", apply)
  }, [preference])

  return { preference, setPreference }
}
