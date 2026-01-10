import React from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ModeToggle() {
    const { setTheme } = useTheme()

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                    Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                    Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                    System
                </DropdownMenuItem>

                <div className="h-[1px] bg-border my-1" />
                <div className="text-xs font-semibold text-muted-foreground px-2 py-1.5 pt-2">
                    Themes
                </div>

                <DropdownMenuItem onClick={() => setTheme("latte")} className="flex items-center gap-2 cursor-pointer">
                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: '#DAC6A2' }}></div>
                    <span>Latte</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("ocean")} className="flex items-center gap-2 cursor-pointer">
                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: '#CFE5F6' }}></div>
                    <span>Ocean</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("matcha")} className="flex items-center gap-2 cursor-pointer">
                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: '#D8EDC0' }}></div>
                    <span>Matcha</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("blush")} className="flex items-center gap-2 cursor-pointer">
                    <div className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: '#FFC1BE' }}></div>
                    <span>Blush</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
