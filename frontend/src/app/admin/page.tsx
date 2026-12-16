"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabaseBrowser } from "../../lib/supabase-browser";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setFeedback("");
    setSuccess(false);

    try {
      const { error } =
        await supabaseBrowser.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        setFeedback(error.message);
        return;
      }

      setSuccess(true);
      setFeedback("Signed in successfully!");
      setPassword("");
      router.replace("/admin/dashboard");
    } catch {
      setFeedback("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F5ED] text-[#102B29]">
      <header className="bg-[#102B29] p-6 text-center">
        <h1 className="text-2xl font-bold text-[#D6B77C]">
          ShalomBayit HomeMatch AI
        </h1>

        <p className="mt-2 text-white">
          Administration Portal
        </p>
      </header>

      <section className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-xl bg-white p-6 shadow-md">
          <h2 className="mb-2 text-2xl font-bold">
            Admin Login
          </h2>

          <p className="mb-6 text-sm">
            Authorized personnel only.
          </p>

          <form
            className="flex flex-col gap-4"
            onSubmit={handleLogin}
          >
            <div>
              <label htmlFor="email" className="mb-1 block font-semibold">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="Enter your admin email"
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block font-semibold">
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#D6B77C] p-3 font-bold disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            {feedback && (
              <p
                role="status"
                className={
                  success
                    ? "text-sm font-semibold text-green-700"
                    : "text-sm font-semibold text-red-600"
                }
              >
                {feedback}
              </p>
            )}
          </form>

          <Link href="/" className="mt-6 block text-sm">
            ← Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}