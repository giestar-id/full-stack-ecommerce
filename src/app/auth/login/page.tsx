"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Menu } from "@/components/Menu";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
    } else {
      router.push(redirect);
      router.refresh();
    }
  };

  return (
    <>
      <main style={{ padding: 0, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navbar onOpenMenu={() => setMenuOpen(true)} />
        
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "6rem 1.5rem" }}>
          <div style={{ width: "100%", maxWidth: "26rem" }}>
            <h1 style={{ fontSize: "2rem", fontWeight: 500, letterSpacing: "-0.02em", marginBottom: "0.5rem" }}>
              Welcome back
            </h1>
            <p style={{ color: "var(--ink-soft)", marginBottom: "2rem", fontSize: "0.875rem" }}>
              Enter your details to sign in to your account.
            </p>

            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {error && (
                <div style={{ background: "rgba(255,0,0,0.1)", color: "red", padding: "0.75rem 1rem", borderRadius: "0.5rem", fontSize: "0.8rem" }}>
                  {error}
                </div>
              )}
              
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                />
              </div>
              
              <div className="field">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.5rem" }}>
                  <label htmlFor="password" style={{ marginBottom: 0 }}>Password</label>
                  <Link href="/auth/forgot-password" style={{ fontSize: "0.7rem", color: "var(--brand)" }}>
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="pill solid"
                disabled={loading}
                style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: "2rem", fontSize: "0.8rem", color: "var(--ink-soft)" }}>
              Don&apos;t have an account?{" "}
              <Link href={`/auth/register?redirect=${encodeURIComponent(redirect)}`} style={{ color: "var(--ink)", fontWeight: 500 }}>
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </main>
      
      <Menu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
