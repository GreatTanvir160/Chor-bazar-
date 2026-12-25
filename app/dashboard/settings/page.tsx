"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  Lock,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  Check,
  AlertTriangle,
  Unlink,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { DiscordIcon } from "@/app/components/DiscordButton";

interface ConnectedAccount {
  id: string;
  provider: string;
  providerAccountId: string;
  username: string | null;
  email: string | null;
  avatar: string | null;
  createdAt: string;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  hasPassword?: boolean;
  accounts?: ConnectedAccount[];
}

function SettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // User state
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Password form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Disconnect modal state
  const [disconnectModalOpen, setDisconnectModalOpen] = useState(false);
  const [disconnectLoading, setDisconnectLoading] = useState(false);
  const [disconnectError, setDisconnectError] = useState("");

  // Flash messages from OAuth redirects
  const [oauthBanner, setOauthBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Fetch current user and connected accounts
  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.error("Failed to load user profile:", err);
    } finally {
      setLoadingUser(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // Parse OAuth feedback from URL query parameters
  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");

    if (success === "discord_linked") {
      setOauthBanner({
        type: "success",
        text: "Your Discord account has been successfully connected to your profile!",
      });
      fetchUser();
    } else if (success === "discord_already_connected") {
      setOauthBanner({
        type: "success",
        text: "This Discord account is already connected to your profile.",
      });
    } else if (error === "discord_already_linked") {
      setOauthBanner({
        type: "error",
        text: "This Discord account is already connected to another user account. Automatic account merging is disabled for security.",
      });
    } else if (error === "discord_not_configured") {
      setOauthBanner({
        type: "error",
        text: "Discord OAuth is not yet configured. Please ensure DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET are set in the .env file.",
      });
    } else if (error === "session_expired_during_link") {
      setOauthBanner({
        type: "error",
        text: "Your session expired while authorizing Discord. Please sign in and try again.",
      });
    } else if (error) {
      setOauthBanner({
        type: "error",
        text: `Authentication error: ${decodeURIComponent(error)}`,
      });
    }
  }, [searchParams]);

  const discordAccount = user?.accounts?.find((a) => a.provider === "discord");
  const hasPassword = Boolean(user?.hasPassword);
  const canDisconnectDiscord = hasPassword || (user?.accounts && user.accounts.filter((a) => a.provider !== "discord").length > 0);

  // Handle password update or set password
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setPasswordLoading(true);

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: hasPassword ? currentPassword : undefined,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setPasswordMessage({
          type: "error",
          text: data.error || "Failed to update password.",
        });
      } else {
        setPasswordMessage({
          type: "success",
          text: data.message || "Password updated successfully!",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        fetchUser(); // refresh hasPassword status
      }
    } catch {
      setPasswordMessage({
        type: "error",
        text: "Network error occurred. Please try again.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle Disconnect Discord
  const handleDisconnectDiscord = async () => {
    setDisconnectLoading(true);
    setDisconnectError("");

    try {
      const res = await fetch("/api/auth/discord/disconnect", {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        setDisconnectError(data.error || "Failed to disconnect Discord.");
        return;
      }

      setDisconnectModalOpen(false);
      setOauthBanner({
        type: "success",
        text: "Discord account has been disconnected.",
      });
      fetchUser();
    } catch {
      setDisconnectError("Network error occurred while disconnecting.");
    } finally {
      setDisconnectLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8 animate-fade-in pb-16">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Security & Connected Accounts</h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your credentials, Discord OAuth integration, and account security preferences.
        </p>
      </div>

      {/* Flash Banner for OAuth status */}
      {oauthBanner && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start justify-between gap-3 animate-fade-in ${
            oauthBanner.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {oauthBanner.type === "success" ? (
              <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-400" />
            )}
            <div>
              <p className="font-semibold">{oauthBanner.type === "success" ? "Success" : "Notice"}</p>
              <p className="text-slate-300 mt-0.5">{oauthBanner.text}</p>
            </div>
          </div>
          <button
            onClick={() => setOauthBanner(null)}
            className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded"
          >
            ✕
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════════
          SECTION 1: CONNECTED ACCOUNTS & PROVIDERS
      ══════════════════════════════════════════════════════════════════════════ */}
      <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Connected Login Providers</h2>
            <p className="text-xs text-slate-400">
              Sign in effortlessly using multiple verified identity providers
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Email / Password Provider Item */}
          <div className="p-4 rounded-xl bg-[#14141e] border border-[#222233] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 shrink-0">
                <Mail size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Email Authentication</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Connected
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {user?.email || "Primary Account Email"}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {hasPassword ? "Password is active" : "Password not set (Registered via Discord)"}
                </p>
              </div>
            </div>

            <span className="text-xs text-slate-400 font-medium px-3 py-1.5 rounded-lg bg-white/5 self-start sm:self-auto">
              Primary Account
            </span>
          </div>

          {/* Discord Provider Item */}
          <div className="p-4 rounded-xl bg-[#14141e] border border-[#222233] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center text-[#5865F2] shrink-0 overflow-hidden">
                {discordAccount?.avatar ? (
                  <img
                    src={discordAccount.avatar}
                    alt="Discord Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <DiscordIcon size={20} />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Discord</span>
                  {discordAccount ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Connected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-slate-400 border border-white/10">
                      Not Connected
                    </span>
                  )}
                </div>

                {discordAccount ? (
                  <div className="mt-1">
                    <p className="text-xs font-semibold text-slate-200">
                      {discordAccount.username || "Discord User"}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      ID: {discordAccount.providerAccountId}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 mt-0.5">
                    Connect your Discord account for fast 1-click login and role sync.
                  </p>
                )}
              </div>
            </div>

            <div className="self-start sm:self-auto">
              {discordAccount ? (
                <button
                  type="button"
                  onClick={() => {
                    setDisconnectError("");
                    setDisconnectModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium border border-red-500/20 transition-all cursor-pointer"
                >
                  <Unlink size={13} />
                  <span>Disconnect</span>
                </button>
              ) : (
                <a
                  href="/api/auth/discord?mode=link"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-xs font-semibold shadow-md shadow-[#5865F2]/20 transition-all cursor-pointer"
                >
                  <DiscordIcon size={14} />
                  <span>Connect Discord</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════════
          SECTION 2: PASSWORD MANAGEMENT
      ══════════════════════════════════════════════════════════════════════════ */}
      <div className="p-6 rounded-2xl bg-[#111118] border border-[#1e1e2e]">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <KeyRound size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              {hasPassword ? "Change Password" : "Set Account Password"}
            </h2>
            <p className="text-xs text-slate-400">
              {hasPassword
                ? "Ensure your account is using a strong, unique password"
                : "Add an email password to enable both password and Discord sign in"}
            </p>
          </div>
        </div>

        {passwordMessage && (
          <div
            className={`mb-5 p-3.5 rounded-xl border text-xs flex items-start gap-2 ${
              passwordMessage.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border-red-500/30 text-red-300"
            }`}
          >
            {passwordMessage.type === "success" ? (
              <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
            )}
            <span>{passwordMessage.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {/* Current Password (only required if hasPassword is true) */}
          {hasPassword && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showCurrent ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/40 border border-[#1e1e2e] hover:border-white/20 focus:border-emerald-500 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  tabIndex={-1}
                >
                  {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          )}

          {/* New Password */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {hasPassword ? "New Password" : "Create Password"}
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type={showNew ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/40 border border-[#1e1e2e] hover:border-white/20 focus:border-emerald-500 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                tabIndex={-1}
              >
                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type={showNew ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/40 border border-[#1e1e2e] hover:border-white/20 focus:border-emerald-500 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="py-2.5 px-6 rounded-xl font-semibold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/40 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {passwordLoading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <ShieldCheck size={14} />
            )}
            <span>
              {passwordLoading
                ? "Saving..."
                : hasPassword
                ? "Update Password"
                : "Set Password"}
            </span>
          </button>
        </form>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════════
          CONFIRM DISCONNECT DISCORD MODAL
      ══════════════════════════════════════════════════════════════════════════ */}
      {disconnectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0e0e17] border border-[#232336] p-6 shadow-2xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 mx-auto mb-4">
              <Unlink size={22} />
            </div>

            <h3 className="text-base font-bold text-white text-center">
              Disconnect Discord Account?
            </h3>

            {!canDisconnectDiscord ? (
              <div className="mt-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Cannot Disconnect</p>
                  <p className="text-amber-200/80 mt-0.5">
                    Discord is currently your only authentication method. Please set an account password first before disconnecting Discord.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center mt-2">
                Are you sure you want to disconnect{" "}
                <span className="font-semibold text-white">
                  @{discordAccount?.username || "Discord"}
                </span>
                ? You will no longer be able to log in with 1-click Discord authentication.
              </p>
            )}

            {disconnectError && (
              <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {disconnectError}
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDisconnectModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              {canDisconnectDiscord && (
                <button
                  type="button"
                  onClick={handleDisconnectDiscord}
                  disabled={disconnectLoading}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-950/40 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {disconnectLoading ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Unlink size={14} />
                  )}
                  <span>Disconnect</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-slate-500">
          <RefreshCw size={20} className="animate-spin text-emerald-500 mr-2" />
          <span className="text-xs">Loading settings...</span>
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
