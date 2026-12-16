"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [emailOrMobile, setEmailOrMobile] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-canvas pt-28 pb-20 px-4">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-floating sm:p-9 space-y-5">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-navy hover:text-saffron"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Login
        </Link>

        <div className="space-y-1.5">
          <KeyRound className="h-8 w-8 text-saffron" />
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Reset Password
          </h1>
          <p className="text-xs text-ink-muted">
            Enter your registered email or mobile number to receive a password
            reset link.
          </p>
        </div>

        {sent ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-2">
            <p className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Reset Instructions Triggered
            </p>
            <p>
              If an account matches <strong>{emailOrMobile}</strong>, reset
              instructions will be dispatched via the configured notification
              provider.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (emailOrMobile.trim()) setSent(true);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink">
                Email or Mobile Number
              </label>
              <Input
                required
                placeholder="name@example.com or 9876543210"
                value={emailOrMobile}
                onChange={(e) => setEmailOrMobile(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Send Reset Instructions
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
