import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import TextField from "../../components/ui/TextField.jsx";
import Button from "../../components/ui/Button.jsx";
import Icon from "../../components/ui/Icon.jsx";
import { STORE_URL } from "../../config/sites.js";
import logo from "../../assets/images/ic-logo.webp";

/**
 * Login screen for the admin app (admin.<domain>). Only accounts with the
 * admin role get in; a customer login is signed straight back out.
 */
export default function AdminLogin() {
  const { login, logout, isAuthenticated, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Arrived here because a signed-in non-admin hit an admin page.
  useEffect(() => {
    if (location.state?.notAdmin) {
      setError("That account doesn't have admin access.");
      logout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!loading && isAuthenticated && isAdmin) return <Navigate to={redirectTo} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const user = await login(email.trim(), password);
      if (user?.role !== "admin") {
        await logout();
        setError("That account doesn't have admin access.");
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Couldn't log in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <img src={logo} alt="IC Electricals" className="mx-auto h-12 w-auto" />
        <h1 className="mt-6 text-center font-display text-2xl font-bold text-neutral-900">Admin login</h1>
        <p className="mt-1 text-center text-sm text-neutral-500">Staff only</p>

        {error && (
          <div className="mt-6 flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
            <Icon name="circleExclamation" className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <TextField
            id="email"
            label="Email address"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="relative">
            <TextField
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-[34px] text-neutral-400 hover:text-neutral-600"
            >
              <Icon name={showPassword ? "eyeSlash" : "eye"} />
            </button>
          </div>
          <Button type="submit" variant="primary" className="w-full justify-center" disabled={submitting}>
            {submitting && <Icon name="spinner" className="animate-spin" />}
            {submitting ? "Logging in..." : "Log In"}
          </Button>
        </form>

        <a href={STORE_URL} className="mt-6 block text-center text-sm text-neutral-500 hover:text-neutral-900">
          ← Back to the store
        </a>
      </div>
    </div>
  );
}
