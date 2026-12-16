"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, UserCheck, UserPlus } from "lucide-react";
import { useAuthStore } from "@/store";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const { loginApi, loginDemo, loginGuest } = useAuthStore();

  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || !identifier.trim() || password.length < 8) {
      setError(
        "Please enter your name, email, and a password (8+ characters)."
      );
      return;
    }
    setError(null);
    try {
      const res = await apiClient.register({
        fullName: fullName.trim(),
        email: identifier.includes("@")
          ? identifier.trim()
          : `${identifier.trim()}@demo.local`,
        mobile: /^[6-9]\d{9}$/.test(identifier.trim())
          ? identifier.trim()
          : "9876543210",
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
      if (msg.toLowerCase().includes("already exists")) {
        setError(msg);
        return;
      }
    }

    loginDemo(fullName, identifier);
    router.push("/my-bookings");
  };

  return (
    <div className="min-h-screen bg-canvas pt-28 pb-20 px-4">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-floating sm:p-9">
        <div className="space-y-2 text-center">
          <span className="inline-block rounded-full bg-saffron-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-saffron-hover">
            Demonstration Account
          </span>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Create Demo Account
          </h1>
          <p className="text-xs text-ink-muted">
            Preview registration for client demos. No passwords are stored in
            local storage.
          </p>
        </div>

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Full Name
            </label>
            <Input
              id="reg-name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="reg-identifier"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Email or Mobile Number
            </label>
            <Input
              id="reg-identifier"
              type="text"
              placeholder="e.g. aarav@example.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Password (Demo Only)
            </label>
            <div className="relative">
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Choose demo password"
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

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full">
            <UserPlus className="h-4 w-4" />
            <span>Create Demo Session</span>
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
          onClick={() => {
            loginGuest();
            router.push("/search");
          }}
          className="w-full"
        >
          <UserCheck className="h-4 w-4" />
          <span>Continue as Guest</span>
        </Button>

        <p className="mt-6 text-center text-xs text-ink-muted">
          Already have a demo account?{" "}
          <Link href="/login" className="font-bold text-saffron hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
