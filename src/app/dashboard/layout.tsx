"use client";

import { AppSidebar } from "@/components/layout/AppSidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen w-full bg-background overflow-hidden relative selection:bg-primary/20">
            {/* Sidebar */}
            <AppSidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                {/* Subtle glassmorphic background layer */}
                <div className="absolute inset-0 bg-background/50 pointer-events-none" />

                {/* Actual wrapper */}
                <main className="flex-1 flex flex-col h-full overflow-y-auto relative z-10 p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
