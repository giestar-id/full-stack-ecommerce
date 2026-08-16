"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Menu } from "@/components/Menu";

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
    } else {
      // Typically needs email verification depending on Supabase settings.
      // If auto-confirm is enabled, they will be logged in.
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
              Create an account
            </h1>
            <p style={{ color: "var(--ink-soft)", marginBottom: "2rem", fontSize: "0.875rem" }}>
              Join us to get the best shopping experience.
            </p>

            <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {error && (
                <div style={{ background: "rgba(255,0,0,0.1)", color: "red", padding: "0.75rem 1rem", borderRadius: "0.5rem", fontSize: "0.8rem" }}>
                  {error}
                </div>
              )}
              
              <div className="field">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                />
              </div>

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
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                className="pill solid"
                disabled={loading}
                style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}
              >
                {loading ? "Creating account..." : "Sign Up"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: "2rem", fontSize: "0.8rem", color: "var(--ink-soft)" }}>
              Already have an account?{" "}
              <Link href={`/auth/login?redirect=${encodeURIComponent(redirect)}`} style={{ color: "var(--ink)", fontWeight: 500 }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
      
      <Menu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
