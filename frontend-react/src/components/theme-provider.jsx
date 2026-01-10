import React, { createContext, useContext, useEffect, useState } from "react"

const ThemeProviderContext = createContext({
    theme: "system",
    setTheme: () => null,
})

export function ThemeProvider({
    children,
    defaultTheme = "system",
    storageKey = "vite-ui-theme",
    ...props
}) {
    const [theme, setTheme] = useState(
        () => localStorage.getItem(storageKey) || defaultTheme
    )
    const [customColor, setCustomColor] = useState(
        () => localStorage.getItem("vite-ui-custom-color") || "#8F957C"
    )

    useEffect(() => {
        const root = window.document.documentElement

        root.classList.remove("light", "dark", "latte", "ocean", "matcha", "blush")
        // Remove any inline styles for background if switching away from custom
        if (!['latte', 'ocean', 'matcha', 'blush'].includes(theme)) {
            root.style.removeProperty('--background');
            // Reset foreground/primary if needed, but for now we focus on the main requested change.
            // Actually, we should probably reset variables if we set them.
            root.style.removeProperty('--primary');
        }

        if (theme === "system") {
            const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
                .matches
                ? "dark"
                : "light"

            root.classList.add(systemTheme)
            return
        }

        // Custom themes list
        const customThemes = ['latte', 'ocean', 'matcha', 'blush'];

        if (customThemes.includes(theme)) {
            root.classList.add(theme);
            return;
        }

        root.classList.add(theme)
    }, [theme, customColor])

    const value = {
        theme,
        setTheme: (theme) => {
            localStorage.setItem(storageKey, theme)
            setTheme(theme)
        },
        customColor,
        setCustomColor: (color) => {
            localStorage.setItem("vite-ui-custom-color", color)
            setCustomColor(color)
        }
    }

    return (
        <ThemeProviderContext.Provider {...props} value={value}>
            {children}
        </ThemeProviderContext.Provider>
    )
}

// Helper to convert Hex to HSL for Tailwind variables (which usually expect straight numbers for H S L?)
// Actually index.css defines variables like: --background: 0 0% 100%; (HSL)
// So we need to convert Hex to H S% L% format.
function hexToHsl(hex) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    let r = parseInt(result[1], 16);
    let g = parseInt(result[2], 16);
    let b = parseInt(result[3], 16);
    r /= 255, g /= 255, b /= 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max == min) {
        h = s = 0; // achromatic
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);
    return `${h} ${s}% ${l}%`;
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext)

    if (context === undefined)
        throw new Error("useTheme must be used within a ThemeProvider")

    return context
}
