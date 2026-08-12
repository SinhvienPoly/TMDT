"use client";

import { useState } from "react";

import { IoChevronDown } from "react-icons/io5";

import { cn } from "@/lib/utils";
import { useResponsive } from "@/hooks/use-responsive";
import Link from "next/link";
import { ADMIN_SIDEBAR_MENU_ITEMS, ANY_SETTINGS } from "@/common/consts";

type SidebarAdminProps = {
    isOpen: boolean;
    onClose: () => void;
};

const SidebarAdmin = ({ isOpen, onClose }: SidebarAdminProps) => {
    const breakpoints = useResponsive([768]);

    const [expandedMenu, setExpandedMenu] = useState<string | null>("Products");

    const toggleMenu = (label: string) => {
        setExpandedMenu(expandedMenu === label ? null : label);
    };

    return (
        <>
            {/* Mobile Overlay - visible only on mobile when open */}
            {isOpen && (
                <div
                    className={cn("hidden fixed inset-0 bg-black/60 z-30", {
                        flex: breakpoints === 0,
                    })}
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "bg-sidebar border-r flex flex-col h-full transition-all duration-300",
                    // Mobile: fixed position, hidden when closed
                    "fixed md:relative z-40",
                    "w-64",
                    // Mobile: slide in/out animation
                    "md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
                    // Hide sidebar on mobile screens when closed

                    {
                        flex: breakpoints > 0,
                    },
                )}
            >
                {/* Scrollable Content - Main Menu and Sales Channels */}
                <nav
                    className={cn("flex-1 overflow-y-auto px-3 lg:px-4 py-4 space-y-1", {
                        "mb-14": breakpoints === 0,
                    })}
                >
                    {/* Main Menu */}
                    {ADMIN_SIDEBAR_MENU_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const hasSubmenu = item.submenu && item.submenu.length > 0;
                        const isExpanded = expandedMenu === item.label;

                        return (
                            <div key={item.label}>
                                <Link
                                    href={item.href}
                                    onClick={() => hasSubmenu && toggleMenu(item.label)}
                                    className={cn(
                                        "w-full flex items-center justify-between px-3 lg:px-4 py-2 lg:py-3 rounded-lg text-xs lg:text-sm font-medium transition-colors",
                                        item.label === "Products" && isExpanded
                                            ? "hover:bg-white dark:hover:bg-zinc-700"
                                            : "text-primary hover:bg-white dark:hover:bg-zinc-700",
                                    )}
                                >
                                    <div className="flex items-center gap-2 lg:gap-3 min-w-0">
                                        <Icon className="w-5 h-5 shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                    </div>
                                    {hasSubmenu && (
                                        <IoChevronDown
                                            className={cn(
                                                "w-4 h-4 transition-transform shrink-0",
                                                isExpanded ? "rotate-180" : "",
                                            )}
                                        />
                                    )}
                                </Link>

                                {/* Submenu */}
                                {hasSubmenu && isExpanded && (
                                    <div className="pl-4 space-y-1">
                                        {item.submenu.map((sub) => (
                                            <Link
                                                key={sub.label}
                                                href={sub.href}
                                                onClick={onClose}
                                                className="block px-3 py-2 text-xs lg:text-sm text-primary hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-colors truncate"
                                            >
                                                {sub.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Settings - Fixed at bottom with border */}
                <div className="sticky bottom-0 px-3 lg:px-4 py-2 lg:py-4 border-t border-sidebar-border space-y-1 shrink-0 bg-sidebar">
                    {ANY_SETTINGS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <a
                                key={item.label}
                                href={item.href}
                                onClick={onClose}
                                className={cn(
                                    "flex items-center gap-2 lg:gap-3 px-3 lg:px-4 py-2 lg:py-3 rounded-lg text-xs lg:text-sm hover:bg-white dark:hover:bg-zinc-700 transition-colors",
                                    "min-w-0",
                                )}
                            >
                                <Icon className="w-5 h-5 shrink-0" />
                                <span className="truncate">{item.label}</span>
                            </a>
                        );
                    })}
                </div>
            </aside>
        </>
    );
};

export default SidebarAdmin;
