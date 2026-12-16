"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, UserCheck } from "lucide-react";
import { useAuthStore } from "@/store";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { loginApi, loginDemo, loginGuest } = useAuthStore();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || password.length < 4) {
      setError(
        "Enter an email/mobile and a password (at least 4 characters)."
      );
      return;
    }
    setError(null);
    try {
      const res = await apiClient.login({
        emailOrMobile: identifier.trim(),
        password,
      });
      loginApi(
        {
          id: res.user.id,
          name: res.user.fullName,
          emailOrMobile: res.user.email,
          isGuest: false,
          loggedInAt: new Date().toISOString(),
        },
        res.accessToken
      );
      router.push("/my-bookings");
      return;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("invalid credentials")) {
        setError(msg);
        return;
      }
    }

    const derivedName = identifier.includes("@")
      ? identifier.split("@")[0]
      : "Traveller";
    loginDemo(derivedName, identifier);
    router.push("/my-bookings");
  };

  const handleGuest = () => {
    loginGuest();
    router.push("/search");
  };

  return (
    <div className="min-h-screen bg-canvas pt-28 pb-20 px-4">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-floating sm:p-9">
        <div className="space-y-2 text-center">
          <span className="inline-block rounded-full bg-saffron-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-saffron-hover">
            Demonstration Authentication
          </span>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Welcome Back
          </h1>
          <p className="text-xs text-ink-muted">
            Sign in with any demo email/mobile or continue as a guest presenter.
            Passwords are never stored.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Email or Mobile Number
            </label>
            <Input
              id="login-identifier"
              type="text"
              placeholder="e.g. aarav@example.com or 9876543210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Password (Demo Only)
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter demo password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-ink-muted">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-saffron"
              />
              <span>Remember demo session</span>
            </label>
            <button
              type="button"
              onClick={() => setForgotNotice(true)}
              className="font-bold text-saffron hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {forgotNotice && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
              Password recovery is simulated in this frontend POC. You can enter
              any 4+ character demo password or continue as Guest.
            </p>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full">
            <LogIn className="h-4 w-4" />
            <span>Demo Login</span>
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
          <div className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <Button
          type="button"
          variant="navy"
          size="lg"
          onClick={handleGuest}
          className="w-full"
        >
          <UserCheck className="h-4 w-4" />
          <span>Continue as Guest</span>
        </Button>

        <p className="mt-6 text-center text-xs text-ink-muted">
          Don&apos;t have a demo account?{" "}
          <Link href="/register" className="font-bold text-saffron hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
