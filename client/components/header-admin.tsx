"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";

import { IoSearch, IoNotifications, IoMenu } from "react-icons/io5";
import { CiLight, CiDark, CiSettings, CiLogout, CiUser } from "react-icons/ci";

import { useTheme } from "@/app/providers/theme-provider";
import { useResponsive } from "@/hooks/use-responsive";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

type HeaderAdminProps = {
    onMenuToggle?: () => void;
};

const HeaderAdmin = ({ onMenuToggle }: HeaderAdminProps) => {
    const breakpoints = useResponsive([768]);

    const { theme, setTheme } = useTheme();

    return (
        <header className="bg-background border-b border-gray-200 sticky top-0 z-40">
            <div className="grid grid-cols-[1fr_1fr_1fr] gap-x-2 place-content-center px-3 sm:px-4 md:px-6 py-3 sm:py-4 h-14 sm:h-16">
                {/* Left Section - Logo and Menu/Search */}
                <div className="flex items-center gap-3 sm:gap-6 md:gap-8 flex-1 min-w-0">
                    {/* Menu Toggle - visible only on mobile */}
                    <Button onClick={onMenuToggle} className="md:hidden" aria-label="Toggle menu">
                        <IoMenu className="w-6 h-6 text-gray-700" />
                    </Button>

                    {/* Logo - hidden on very small screens */}
                    <div
                        className={cn("flex items-center gap-2 shrink-0", {
                            hidden: breakpoints === 0,
                        })}
                    >
                        <svg className="w-6 sm:w-8 h-6 sm:h-8" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20.25 6.375c0-1.035-.84-1.875-1.875-1.875H5.625C4.59 4.5 3.75 5.34 3.75 6.375v11.25c0 1.035.84 1.875 1.875 1.875h13.75c1.035 0 1.875-.84 1.875-1.875V6.375z" />
                        </svg>
                        <span className="hidden sm:block text-lg sm:text-xl font-semibold text-primary">Shopify</span>
                    </div>

                    {/* Search Bar - hidden on very small screens */}
                </div>
                <div className={cn("w-full max-w-160")}>
                    <Button className="w-full max-w-160 h-9.5">
                        <div className="flex justify-between w-full px-4">
                            <div className="flex items-center gap-0.5">
                                <IoSearch size={16} />
                                <span>Search</span>
                            </div>

                            <div className="flex items-center">
                                <kbd className="text-xs text-gray-400 hidden md:block shrink-0">⌘ K</kbd>
                            </div>
                        </div>
                    </Button>
                </div>

                {/* Right Section - Actions */}
                <div className="flex justify-end items-center gap-2 sm:gap-4 shrink-0">
                    {/* Divider - hidden on mobile */}

                    {/* Icons */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Toggle Theme */}
                        <Button className="h-9 w-9" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                            {theme === "dark" ? <CiLight size={16} /> : <CiDark size={16} />}
                        </Button>

                        <Popover>
                            <PopoverTrigger asChild>
                                <Button className="h-9 w-9">
                                    <IoNotifications size={16} />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" sideOffset={10}>
                                <PopoverHeader>
                                    <PopoverTitle>Thông báo</PopoverTitle>

                                    {/* Notification */}
                                    <div></div>
                                </PopoverHeader>
                            </PopoverContent>
                        </Popover>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    className="h-9 from-green-600 to-green-600 dark:from-green-600 dark:to-green-600 text-white!"
                                    size={"sm"}
                                >
                                    My shop
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-40" align="end" sideOffset={10}>
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                    <DropdownMenuItem>
                                        <Link href={"/admin/profile"} className="w-full flex items-center gap-x-2">
                                            <CiUser />
                                            Tài khoản
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        <Link href={"/admin/settings"} className="w-full flex items-center gap-x-2">
                                            <CiSettings />
                                            Cài đặt
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                    <DropdownMenuItem>
                                        <button className="w-full flex items-center gap-x-2 cursor-pointer">
                                            <CiLogout />
                                            Đăng xuất
                                        </button>
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default HeaderAdmin;
