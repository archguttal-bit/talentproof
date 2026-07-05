"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";

export default function DashboardUserProfile() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed left-6 bottom-6 z-50"
    >
      <div className="relative">
        {/* Glow border */}
        <div className="absolute -inset-[1.5px] rounded-2xl opacity-90 blur-sm"
          style={{
            background: "linear-gradient(135deg, rgba(59,130,246,0.8), rgba(34,211,238,0.5), rgba(59,130,246,0.8))",
          }}
        />

        <div className="relative rounded-2xl p-4 w-60 shadow-2xl"
          style={{
            background: "rgba(30,41,59,0.92)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          <div className="flex items-center gap-3 mb-3">
            {/* Avatar */}
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 shadow-lg shadow-primary/40">
              <span className="text-white font-bold text-base">{initials}</span>
            </div>

            {/* Name & Email */}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-blue-300 truncate font-medium">
                {user.email}
              </p>
            </div>
          </div>

          {/* Company */}
          {user.company && (
            <p className="text-xs text-blue-200/80 mb-3 truncate px-0.5 font-medium">
              {user.company}
            </p>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.08))",
              color: "#FCA5A5",
              border: "1px solid rgba(239,68,68,0.2)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "linear-gradient(135deg, rgba(239,68,68,0.25), rgba(239,68,68,0.15))";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.08))";
            }}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </motion.div>
  );
}
