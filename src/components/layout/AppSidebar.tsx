"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, PlusCircle, Settings, Download, Folder, File, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState, useEffect } from "react";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Documents", href: "/dashboard/documents", icon: Folder },
    { name: "New Document", href: "/dashboard/editor", icon: PlusCircle },
];

export function AppSidebar() {
    const pathname = usePathname();
    const [recentDocs, setRecentDocs] = useState<any[]>([]);

    useEffect(() => {
        fetch("/api/documents")
            .then(res => res.json())
            .then(data => {
                if (data && !data.error) setRecentDocs(data.slice(0, 3));
            })
            .catch(console.error);
    }, [pathname]);

    return (
        <div className="flex h-full w-64 flex-col border-r bg-card shadow-sm dark:bg-card">
            <div className="flex h-16 shrink-0 items-center px-6 text-primary">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <FileText className="h-6 w-6" />
                    <span className="text-xl font-bold tracking-tight">AI PDF Studio</span>
                </Link>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto">
                <nav className="flex-1 space-y-1 px-4 py-4">
                    <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Overview
                    </p>
                    {navigation.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                                    "group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors"
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                                        "mr-3 h-5 w-5 flex-shrink-0 transition-colors"
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        );
                    })}

                    <div className="mt-8">
                        <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            Recent Files
                        </p>
                        <div className="space-y-1">
                            {recentDocs.length > 0 ? (
                                recentDocs.map((doc) => (
                                    <Link
                                        key={doc.id}
                                        href={`/dashboard/editor?id=${doc.id}`}
                                        className="text-muted-foreground hover:bg-secondary hover:text-foreground group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors w-full truncate"
                                    >
                                        <File className="mr-3 h-4 w-4" />
                                        {doc.title}
                                    </Link>
                                ))
                            ) : (
                                <p className="px-2 text-xs text-muted-foreground/50 italic">No recent documents</p>
                            )}
                        </div>
                    </div>
                </nav>
            </div>
            <div className="flex items-center justify-between border-t p-4">
                <Link href="/dashboard/settings" className="group flex items-center flex-1">
                    <div className="flex items-center">
                        <div>
                            <div className="inline-block h-9 w-9 overflow-hidden rounded-full bg-secondary flex items-center justify-center">
                                <Settings className="h-5 w-5 text-muted-foreground" />
                            </div>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-foreground">Settings</p>
                            <p className="text-xs font-medium text-muted-foreground">Manage profile</p>
                        </div>
                    </div>
                </Link>
                <ThemeToggle />
            </div>
        </div>
    );
}
