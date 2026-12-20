import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

export function AuthScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      if (response.status === 429) {
        setError("Too many login attempts. Wait a bit, then try again.");
      } else if (response.status >= 500) {
        setError("Could not sign in right now.");
      } else if (!response.ok) {
        setError("The email or password is incorrect.");
      } else {
        setPassword("");
        router.refresh();
      }
    } catch {
      setError("Could not sign in right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell auth-shell">
      <section className="auth-hero panel panel--transparent">
        <div className="auth-hero__copy">
          <p className="hero-copy__eyebrow">Private access</p>
          <h1>Open the portfolio with the owner account only.</h1>
          <p className="hero-copy__text">Only the configured owner can sign in and access the saved portfolio.</p>

          <div className="auth-hero__meta">
            <span className="status-chip status-chip--neutral">Private owner access only</span>
          </div>
        </div>

        <div className="auth-card">
          <p className="panel-heading__eyebrow">Sign in</p>
          <h2>Owner login</h2>
          <p className="auth-card__text">Enter the private credentials to load and edit the shared portfolio.</p>

          <form className="auth-form" onSubmit={(event) => void handleSignIn(event)}>
            <label className="input-field">
              <span>Email</span>
              <div className="input-shell">
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </label>

            <label className="input-field">
              <span>Password</span>
              <div className="input-shell">
                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
            </label>

            {error ? <div className="auth-error" role="alert">{error}</div> : null}

            <button
              type="submit"
              className="button button--primary auth-submit"
              disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
