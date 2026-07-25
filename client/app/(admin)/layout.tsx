"use client";

import { ReactNode, useState } from "react";

import HeaderAdmin from "@/components/header-admin";
import SidebarAdmin from "@/components/sidebar-admin";

type Props = { children: ReactNode };

const AdminLayout = ({ children }: Props) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="h-screen flex flex-col bg-sidebar">
            {/* Header */}
            <HeaderAdmin onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

            {/* Main Content with Sidebar */}
            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <SidebarAdmin isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto bg-secondary">
                    <div className="p-4 sm:p-6 md:p-8">{children}</div>
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
