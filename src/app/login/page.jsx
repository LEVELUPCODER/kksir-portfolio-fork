'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, User, Lock, ShieldCheck, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import "./login.css";

const inputBase =
  "glass-input w-full rounded-xl border bg-white/10 py-3 pl-11 text-white placeholder-white/50 " +
  "outline-none transition duration-200 focus:bg-white/15 focus:ring-2";
const inputNormal = "border-white/20 focus:border-white/50 focus:ring-cyan-300/40";
const inputInvalid = "border-red-400 ring-2 ring-red-500/40 focus:border-red-300 focus:ring-red-400/50";

// Cyan labels; the soft dark shadow keeps them readable when a bright glow
// drifts behind the glass.
const labelClass =
  "mb-1.5 block text-sm font-semibold tracking-wide text-[#67E8F9] [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  // { title, detail } while an error is shown, otherwise null.
  const [error, setError] = useState(null);
  // Bumped on every failed attempt so the message shakes again each time.
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showError = (title, detail) => {
    setError({ title, detail });
    setFailedAttempts((n) => n + 1);
    setIsSubmitting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await signIn("credentials", {
        username,
        password,
        remember: rememberMe ? "true" : "false",
        redirect: false
      });
      if (result?.error) {
        showError("Wrong username or password", "Please check your details and try again.");
      } else {
        router.push("/admin");
      }
    } catch {
      showError("Could not sign in", "Something went wrong. Please try again.");
    }
  };

  const onFieldChange = (setter) => (e) => {
    setter(e.target.value);
    if (error) setError(null);
  };

  const inputClass = `${inputBase} ${error ? inputInvalid : inputNormal}`;

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#031a2b] via-[#064A6E] to-[#2b1650] px-4 py-10"
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      {/* Colour glows behind the glass */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="login-glow login-glow-1 absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#0891B2] opacity-50 blur-3xl" />
        <div className="login-glow login-glow-2 absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-[#663399] opacity-50 blur-3xl" />
        <div className="login-glow login-glow-3 absolute right-1/4 top-1/3 h-72 w-72 rounded-full bg-[#0284C7] opacity-30 blur-3xl" />
        <div className="login-glow login-glow-4 absolute bottom-1/4 left-1/4 h-56 w-56 rounded-full bg-fuchsia-500 opacity-20 blur-3xl" />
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
              key={failedAttempts}
              id="login-error"
              role="alert"
              className="login-error mb-6 flex items-start gap-3 rounded-2xl border border-red-300/60 bg-red-600 px-5 py-4 text-white shadow-lg shadow-red-950/50"
            >
              <AlertCircle className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-lg font-bold leading-snug">{error.title}</p>
                <p className="mt-1 text-sm text-red-50">{error.detail}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className={labelClass}>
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
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "login-error" : undefined}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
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
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "login-error" : undefined}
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

            <label htmlFor="remember-me" className="flex cursor-pointer select-none items-center gap-3">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 shrink-0 cursor-pointer rounded border-white/40 bg-white/10 accent-[#67E8F9] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
              />
              <span className="text-sm font-medium text-white/90">
                Remember me
                <span className="ml-1.5 font-normal text-white/60">· stay signed in for 30 days</span>
              </span>
            </label>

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
    </div>
  );
}
