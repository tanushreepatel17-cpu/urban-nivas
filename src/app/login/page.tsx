"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Phone, ShieldCheck } from "lucide-react";
import { useMarketplace } from "@/components/MarketplaceContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth } = useMarketplace();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [devMockOtp, setDevMockOtp] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);
    setStatusMsg(null);

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setErrorMsg("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) {
        setErrorMsg("Database is not connected yet (.env DATABASE_URL missing). Configure PostgreSQL to sign in with OTP.");
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error ?? "Failed to send OTP.");
        return;
      }
      setStatusMsg(data.message ?? "OTP sent.");
      setDevMockOtp(data.devMockOtp ?? null);
      setStep("otp");
    } catch {
      setErrorMsg("Network error while requesting OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);
    if (code.replace(/\D/g, "").length !== 6) {
      setErrorMsg("Enter the 6-digit OTP code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, name }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) {
        setErrorMsg("Database is not connected yet (.env DATABASE_URL missing).");
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error ?? "Invalid OTP.");
        return;
      }
      await refreshAuth();
      router.push("/post");
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold text-[var(--terracotta)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Single Account • Offer &amp; Seek
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[var(--foreground)]">
          Sign in with Mobile OTP
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          One Urban Nivas account lets you list properties, post requirements, offer services, and connect privately.
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {statusMsg}
            {devMockOtp && (
              <span className="mt-1 block font-mono font-bold">
                Dev Mock OTP: {devMockOtp}
              </span>
            )}
          </div>
        )}

        {step === "phone" ? (
          <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Your Name (for new accounts)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Rahul Sharma"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                10-digit Mobile Number
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] py-2.5 pl-9 pr-3 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--terracotta)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--terracotta-dark)] disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Enter 6-digit OTP
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] py-2.5 pl-9 pr-3 font-mono text-sm tracking-widest"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--terracotta)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--terracotta-dark)] disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>

            <button
              type="button"
              onClick={() => setStep("phone")}
              className="w-full text-xs font-medium text-[var(--muted-foreground)] hover:underline"
            >
              Change mobile number
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
