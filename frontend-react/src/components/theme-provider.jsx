import React, { createContext, useContext, useEffect, useState } from "react"

const ThemeProviderContext = createContext({
    theme: "system",
    setTheme: () => null,
})

const ALLOWED_THEMES = ["system", "light", "dark", "latte", "ocean", "matcha", "blush"];

export function ThemeProvider({
    children,
    defaultTheme = "system",
    storageKey = "vite-ui-theme",
    ...props
}) {
    const [theme, setTheme] = useState(
        () => {
            const stored = localStorage.getItem(storageKey);
            return ALLOWED_THEMES.includes(stored) ? stored : defaultTheme;
        }
    )

    useEffect(() => {
        const root = window.document.documentElement

        // Remove all known theme classes
        root.classList.remove(...ALLOWED_THEMES.filter(t => t !== "system"));

        if (theme === "system") {
            const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
                .matches
                ? "dark"
                : "light"

            root.classList.add(systemTheme)
            return
        }

        if (ALLOWED_THEMES.includes(theme)) {
            root.classList.add(theme)
        }
    }, [theme])

    const value = {
        theme,
        setTheme: (theme) => {
            if (ALLOWED_THEMES.includes(theme)) {
                localStorage.setItem(storageKey, theme)
                setTheme(theme)
            }
        },
    }

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    )
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext)

    if (context === undefined)
        throw new Error("useTheme must be used within a ThemeProvider")

    return context
}

