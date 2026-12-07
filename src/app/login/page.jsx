'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, User, Lock, ShieldCheck, AlertCircle, Loader2, ArrowLeft } from "lucide-react";

const inputClass =
  "glass-input w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-11 text-white placeholder-white/50 " +
  "outline-none transition duration-200 focus:border-white/50 focus:bg-white/15 focus:ring-2 focus:ring-cyan-300/40";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false
      });
      if (result?.error) {
        setError("Invalid username or password");
        setIsSubmitting(false);
      } else {
        router.push("/admin");
      }
    } catch {
      setError("Could not sign in. Please try again.");
      setIsSubmitting(false);
    }
  };

  const onFieldChange = (setter) => (e) => {
    setter(e.target.value);
    if (error) setError("");
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#031a2b] via-[#064A6E] to-[#2b1650] px-4 py-10"
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      {/* Colour glows behind the glass */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#0891B2] opacity-50 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-[#663399] opacity-50 blur-3xl" />
        <div className="absolute right-1/4 top-1/3 h-72 w-72 rounded-full bg-[#0284C7] opacity-30 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 h-56 w-56 rounded-full bg-fuchsia-500 opacity-20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-3xl border border-white/20 bg-gradient-to-b from-white/[0.16] to-white/[0.06] p-8 shadow-[0_8px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/25 bg-white/10 shadow-inner">
              <ShieldCheck className="h-7 w-7 text-white" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">Admin Login</h1>
            <p className="mt-2 text-sm text-white/70">Sign in to manage the website</p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2 rounded-xl border border-red-300/30 bg-red-500/15 px-4 py-3 text-sm text-red-100"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-white/80">
                Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-white/60" aria-hidden="true" />
                <input
                  id="username"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={onFieldChange(setUsername)}
                  className={`${inputClass} pr-4`}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-white/80">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-white/60" aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={onFieldChange(setPassword)}
                  className={`${inputClass} pr-12`}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-xl px-3.5 text-white/60 transition hover:text-white focus:outline-none focus-visible:text-white focus-visible:ring-2 focus-visible:ring-cyan-300/40"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 font-semibold text-[#064A6E] shadow-lg shadow-black/20 transition duration-200 hover:bg-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to website
          </Link>
        </div>
      </div>

      {/* Keep browser autofill from painting the glass inputs solid yellow/white */}
      <style jsx global>{`
        .glass-input:-webkit-autofill,
        .glass-input:-webkit-autofill:hover,
        .glass-input:-webkit-autofill:focus {
          -webkit-text-fill-color: #fff;
          caret-color: #fff;
          box-shadow: 0 0 0 1000px rgba(255, 255, 255, 0.08) inset;
          transition: background-color 9999s ease-in-out 0s;
        }
      `}</style>
    </div>
  );
}
