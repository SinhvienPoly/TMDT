"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";

import { Toaster } from "sonner";

type ThemeProviderProps = { children: ReactNode };

type Theme = "light" | "dark" | "system";

type ThemeContextType = {
    theme: Theme;
    setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const ThemeProvider = ({ children }: ThemeProviderProps) => {
    const [theme, setTheme] = useState<Theme>("system");

    const applyTheme = (theme: Theme) => {
        const root = window.document.documentElement;
        root.classList.remove("light", "dark");

        if (theme === "system") {
            const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
            root.classList.add(systemTheme);
        } else {
            root.classList.add(theme);
        }
    };

    const handleSetTheme = (newTheme: Theme) => {
        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);
        applyTheme(newTheme);
    };

    useEffect(() => {
        // Lấy theme từ localStorage hoặc mặc định là system
        const savedTheme = (localStorage.getItem("theme") as Theme) || "system";
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTheme(savedTheme);
        applyTheme(savedTheme);
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, setTheme: handleSetTheme }}>
            <Toaster />
            <TooltipProvider>{children}</TooltipProvider>
        </ThemeContext.Provider>
    );
};

export default ThemeProvider;

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used within a ThemeProvider");
    return context;
};
