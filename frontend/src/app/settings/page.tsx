"use client";

import React, { useEffect, useState } from "react";
import { Bell, CheckCircle2, Lock, Palette, RotateCcw, Save, ShieldCheck, UserCircle2 } from "lucide-react";
import { ShellLayout } from "@/components/ShellLayout";
import { useCreditGuard } from "@/components/creditguard-context";
import { useToast } from "@/components/ToastNotification";

export default function SettingsPage() {
  const { settings, alerts, updateSettings, resetDemoData } = useCreditGuard();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(settings.profile.fullName);
  const [email, setEmail] = useState(settings.profile.email);
  const [role, setRole] = useState(settings.profile.role);
  const [department, setDepartment] = useState(settings.profile.department);
  const [mfaModalOpen, setMfaModalOpen] = useState(false);

  useEffect(() => {
    setFullName(settings.profile.fullName);
    setEmail(settings.profile.email);
    setRole(settings.profile.role);
    setDepartment(settings.profile.department);
  }, [settings.profile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      showToast({ type: "error", title: "Validation Error", description: "Name and email cannot be empty." });
      return;
    }
    updateSettings((prev) => ({
      ...prev,
      profile: { fullName: fullName.trim(), email: email.trim(), role, department },
    }));
    showToast({
      type: "success",
      title: "Profile Updated",
      description: "Saved to local browser storage.",
    });
  };

  const handleResetAll = () => {
    resetDemoData();
    showToast({
      type: "info",
      title: "Prototype Reset Complete",
      description: "All mock transactions, alerts, and preferences restored.",
    });
  };

  const previewDigest = () => {
    const openCount = alerts.filter((a) => a.status === "Open").length;
    const criticalCount = alerts.filter((a) => a.severity === "Critical").length;
    showToast({
      type: "info",
      title: "Suspicious Digest Preview (Demo)",
      description: `${openCount} open alerts queued • ${criticalCount} critical priority items.`,
    });
  };

  return (
    <ShellLayout
      title="Settings & Preferences"
      subtitle="User profile UI, live theme customization, privacy masking, and notification thresholds"
      actions={
        <button onClick={handleResetAll} className="btn-secondary text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Demo Data
        </button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* User Profile UI */}
        <div className="glass-card p-6 lg:col-span-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
              <UserCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">User Profile UI</h2>
              <p className="text-xs text-slate-400">Display identity persisted in browser localStorage</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Full Name</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Work Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Analyst Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field">
                  <option value="Lead Fraud Analyst">Lead Fraud Analyst</option>
                  <option value="Risk Operations Manager">Risk Operations Manager</option>
                  <option value="FinCrime Investigator">FinCrime Investigator</option>
                  <option value="Security Architect">Security Architect</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              Save Profile Changes
            </button>
          </form>
        </div>

        {/* Theme Settings */}
        <div className="glass-card p-6 lg:col-span-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-300">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Theme Settings</h2>
              <p className="text-xs text-slate-400">Live accent gradients, density, and motion controls</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-slate-300">Accent Gradient Theme</p>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "purple-blue", label: "Purple & Blue" },
                  { id: "cyber-indigo", label: "Cyber Indigo" },
                  { id: "emerald-shield", label: "Emerald Shield" },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    updateSettings((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, accentPreset: preset.id },
                    }));
                    showToast({ type: "info", title: `Theme applied: ${preset.label}` });
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                    settings.theme.accentPreset === preset.id
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div>
                <p className="text-xs font-semibold text-white">Compact Interface Density</p>
                <p className="text-[11px] text-slate-400">Tighter typography across tables and cards</p>
              </div>
              <input
                type="checkbox"
                checked={settings.theme.compactMode}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    theme: { ...prev.theme, compactMode: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-violet-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div>
                <p className="text-xs font-semibold text-white">Reduced Motion</p>
                <p className="text-[11px] text-slate-400">Disable page transition animations</p>
              </div>
              <input
                type="checkbox"
                checked={settings.theme.reducedMotion}
                onChange={(e) =>
                  updateSettings((prev) => ({
                    ...prev,
                    theme: { ...prev.theme, reducedMotion: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-violet-500"
              />
            </label>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="glass-card p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Notification Preferences</h2>
                <p className="text-xs text-slate-400">Controls real-time toast popups &amp; alert threshold</p>
              </div>
            </div>
            <button type="button" onClick={previewDigest} className="btn-secondary px-3 py-1.5 text-xs">
              Preview Digest
            </button>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div>
              <p className="text-xs font-semibold text-white">Critical Alert Toast Popups</p>
              <p className="text-[11px] text-slate-400">Show popup notifications during simulations &amp; live stream</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.criticalAlertToast}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  notifications: { ...prev.notifications, criticalAlertToast: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div>
              <p className="text-xs font-semibold text-white">Velocity Burst Auto-Alert (8+ tx / 24h)</p>
              <p className="text-[11px] text-slate-400">Auto-create Fraud Alert when 24h frequency reaches 8+</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.velocityAlerts}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  notifications: { ...prev.notifications, velocityAlerts: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-white">Active Alert Escalation Threshold</span>
              <span className="font-mono text-sky-300">{settings.notifications.alertThreshold} / 100</span>
            </div>
            <input
              type="range"
              min="30"
              max="90"
              value={settings.notifications.alertThreshold}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  notifications: { ...prev.notifications, alertThreshold: Number(e.target.value) },
                }))
              }
              className="mt-2 w-full accent-sky-400"
            />
          </div>
        </div>

        {/* Account & Privacy Settings */}
        <div className="glass-card p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Account &amp; Privacy Settings</h2>
                <p className="text-xs text-slate-400">Live PII masking &amp; simulated security verification</p>
              </div>
            </div>
            <button type="button" onClick={() => setMfaModalOpen(true)} className="btn-secondary px-3 py-1.5 text-xs">
              Test MFA UI
            </button>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div>
              <p className="text-xs font-semibold text-white">Mask Transaction Locations (Privacy Mode)</p>
              <p className="text-[11px] text-slate-400">Masks city names across Transactions, Dashboard &amp; Alerts</p>
            </div>
            <input
              type="checkbox"
              checked={settings.account.maskLocations}
              onChange={(e) => {
                const enabled = e.target.checked;
                updateSettings((prev) => ({
                  ...prev,
                  account: { ...prev.account, maskLocations: enabled },
                }));
                showToast({
                  type: "info",
                  title: enabled ? "Location Masking Enabled" : "Location Masking Disabled",
                });
              }}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <div>
              <p className="text-xs font-semibold text-white">Hardware MFA / Passkey Prompt (UI)</p>
              <p className="text-[11px] text-slate-400">Simulated two-factor verification toggle</p>
            </div>
            <input
              type="checkbox"
              checked={settings.account.twoFactorEnabled}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  account: { ...prev.account, twoFactorEnabled: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
            <label className="mb-1.5 block text-xs font-semibold text-white">Session Idle Timeout</label>
            <select
              value={settings.account.sessionTimeoutMinutes}
              onChange={(e) =>
                updateSettings((prev) => ({
                  ...prev,
                  account: { ...prev.account, sessionTimeoutMinutes: Number(e.target.value) },
                }))
              }
              className="input-field"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-emerald-200">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Frontend-only prototype: All changes persist locally in your browser without storing real payment data.
            </span>
          </div>
        </div>
      </div>

      {/* Simulated MFA Test Modal */}
      {mfaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm space-y-4 p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-white">Simulated MFA Challenge</h3>
            <p className="text-xs text-slate-400">
              {settings.account.twoFactorEnabled
                ? "Hardware Passkey / 2FA is active for high-risk overrides."
                : "2FA is currently disabled in your UI preferences."}
            </p>
            <button
              onClick={() => {
                setMfaModalOpen(false);
                showToast({ type: "success", title: "MFA Simulation Verified" });
              }}
              className="btn-primary w-full"
            >
              Confirm Verification
            </button>
          </div>
        </div>
      )}
    </ShellLayout>
  );
}
