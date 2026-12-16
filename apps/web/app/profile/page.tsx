"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, User } from "lucide-react";
import { useAuthStore } from "@/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  const { user, loginDemo, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [contact, setContact] = useState(user?.emailOrMobile || "");
  const [saved, setSaved] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-canvas pt-28 pb-20 px-4">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <User className="mx-auto h-10 w-10 text-saffron" />
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Sign In to View Your Profile
          </h1>
          <Button asChild>
            <Link href="/login">Go to Login</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pt-24 pb-20 px-4">
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              Customer Profile
            </h1>
            <p className="text-xs text-ink-muted">
              Manage your contact preferences and active session.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={logout}>
            Sign Out
          </Button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loginDemo(name || user.name, contact || user.emailOrMobile);
            setSaved(true);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              Full Name
            </label>
            <Input
              value={name}
              onChange={(e) => {
                setSaved(false);
                setName(e.target.value);
              }}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              Email / Mobile
            </label>
            <Input
              value={contact}
              onChange={(e) => {
                setSaved(false);
                setContact(e.target.value);
              }}
            />
          </div>
          {saved && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Profile updated successfully.
            </p>
          )}
          <Button type="submit">Save Profile Changes</Button>
        </form>
      </div>
    </div>
  );
}
