"use client";

import { useUser } from "@/context/UserContext";
import { cn } from "@/lib/utils";

export function AdminToggle() {
    const { userRole, isAdminMode, toggleAdminMode } = useUser();
    
    const hasAdminAccess = ['admin', 'ADMIN', 'CULTURE_MANAGER', 'culture_manager'].includes(userRole);

    if (!hasAdminAccess) return null;

    return (
        <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Admin Mode</span>
            <button 
                onClick={toggleAdminMode}
                className={cn(
                    "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-green",
                    isAdminMode ? "bg-brand-green" : "bg-gray-300"
                )}
                aria-label="Toggle Admin Mode"
            >
                <span
                    className={cn(
                        "pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm ring-0 transition-transform",
                        isAdminMode ? "translate-x-4" : "translate-x-0"
                    )}
                />
            </button>
        </div>
    );
}
