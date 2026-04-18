"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/Button";

const highlights = ["Track progress", "View deadlines", "Get updates"];

export function LoginCard() {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="relative w-full max-w-lg">
      <div className="absolute -left-20 top-[-110px] h-56 w-56 rounded-full bg-blue-100/80 blur-3xl" />
      <div className="absolute -bottom-12 -right-16 h-52 w-52 rounded-full bg-indigo-100/70 blur-3xl" />
      <div className="relative rounded-[30px] border border-white/60 bg-white/90 p-6 shadow-[0_24px_70px_rgba(17,24,39,0.10)] backdrop-blur sm:p-8">
        <div className="space-y-5">
          <Image
            src="/activity-tracker-logo.svg"
            alt="Activity Tracker logo"
            width={60}
            height={60}
            className="h-[60px] w-[60px] sm:h-[68px] sm:w-[68px]"
            priority
          />

          <div className="space-y-2.5">
            <p className="text-xs font-medium uppercase tracking-[0.35em] text-[#4f64ff] sm:text-sm">
              Welcome Back
            </p>
            <h1 className="text-[46px] leading-[0.9] text-slate-900 sm:text-5xl md:text-[54px]">
              <span className="block font-semibold md:inline">Activity </span>
              <span
                className="block text-[#4f64ff] md:inline"
                style={{ fontFamily: "Georgia, Times New Roman, serif", fontStyle: "italic" }}
              >
                Tracker
              </span>
            </h1>
            <p className="max-w-md text-base leading-7 text-slate-500 sm:text-lg sm:leading-8">
              Sign in with your Google account to access your assigned tasks and
              track your progress.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {highlights.map((item) => (
              <span
                key={item}
                className="rounded-full bg-indigo-50 px-3.5 py-1.5 text-sm font-medium text-[#4f64ff]"
              >
                {item}
              </span>
            ))}
          </div>

          <Button
            fullWidth
            className="h-14 rounded-[20px] text-base shadow-[0_18px_32px_rgba(15,23,42,0.16)] sm:h-16 sm:text-lg"
            onClick={() => {
              setError("");
              startTransition(async () => {
                try {
                  await signIn("google", { callbackUrl: "/" });
                } catch {
                  setError("Unable to start Google sign-in.");
                }
              });
            }}
            disabled={pending}
          >
            <span className="text-lg sm:text-xl">G</span>
            {pending ? "Connecting..." : "Sign in with Google"}
          </Button>

          <p className="text-center text-sm leading-6 text-slate-400">
            Secure sign-in · No password needed · Student accounts only
          </p>

          {error ? <p className="text-center text-sm text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
