"use client";

import { useState } from "react";
import { LogOut, RefreshCw } from "lucide-react";

interface LogoutButtonProps {
  redirectTo?: string;
}

export default function LogoutButton({ redirectTo }: LogoutButtonProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout
    } finally {
      if (redirectTo) {
        window.location.href = redirectTo;
      } else {
        window.location.href = "/login";
      }
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
    >
      {isLoggingOut ? (
        <RefreshCw size={15} className="animate-spin" />
      ) : (
        <LogOut size={15} />
      )}
      <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
    </button>
  );
}
