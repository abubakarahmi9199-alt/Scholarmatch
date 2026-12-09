"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function VerifyEmailClient({
  email,
  emailVerified,
  role,
}: {
  email: string;
  emailVerified: boolean;
  role: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get("token");
  const devOtpParam = searchParams.get("otp");

  const [code, setCode] = useState(devOtpParam || "");
  const [devOtp, setDevOtp] = useState<string | null>(devOtpParam);
  const [verified, setVerified] = useState(emailVerified);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const nextDestination =
    role === "SPONSOR" || role === "ADMIN" ? "/admin" : "/profile";

  useEffect(() => {
    if (!tokenParam || verified) return;
    let active = true;

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokenParam }),
    })
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data.error || "Verification failed");
          return;
        }
        setVerified(true);
        setNotice("Email verified! Redirecting to your workspace...");
        setTimeout(() => {
          router.push(nextDestination);
          router.refresh();
        }, 900);
      })
      .catch(() => {
        if (active) setError("Network error during verification");
      });

    return () => {
      active = false;
    };
  }, [tokenParam, verified, nextDestination, router]);

  const handleSubmitOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Verification failed");
        return;
      }
      setVerified(true);
      setNotice("Email verified! Redirecting to your workspace...");
      setTimeout(() => {
        router.push(nextDestination);
        router.refresh();
      }, 900);
    } catch {
      setError("Network error during verification");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not resend verification code");
        return;
      }
      if (data.devOtpPreview) {
        setDevOtp(data.devOtpPreview);
        setCode(data.devOtpPreview);
      }
      setNotice("A fresh 6-digit verification code was issued.");
    } catch {
      setError("Network error while resending code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
        <MailCheck className="h-6 w-6" />
      </div>

      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
        {verified ? "Email Verified" : "Verify your email"}
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        We sent a 6-digit OTP code and verification link to{" "}
        <strong className="text-slate-900 dark:text-white">{email}</strong>.
      </p>

      {devOtp && !verified && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
          <strong>Local Console Dev Preview:</strong> Your OTP code is{" "}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold dark:bg-slate-900">
            {devOtp}
          </code>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {!verified ? (
        <form onSubmit={handleSubmitOtp} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="otp"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              6-Digit Verification Code
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-center font-mono text-lg tracking-widest text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Verify Email
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
            {resending ? "Sending..." : "Resend OTP Code"}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => router.push(nextDestination)}
          className="mt-6 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Continue to Workspace
        </button>
      )}
    </div>
  );
}
