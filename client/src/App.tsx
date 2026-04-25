import { FormEvent, useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

type User = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  createdAt: string;
};

type AuthResponse = {
  message?: string;
  user?: User;
};

const countryCodes = ["+91", "+1", "+44", "+61", "+81", "+971", "+49", "+33", "+65"];

const emptyForm = {
  fullName: "",
  email: "",
  countryCode: "+91",
  phone: "",
  city: "",
  password: "",
  confirmPassword: ""
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    void fetch("/api/auth/me", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }

        const data = (await response.json()) as AuthResponse;
        setUser(data.user ?? null);
        return null;
      })
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) {
    return (
      <div className="screen shell">
        <div className="card">
          <p className="eyebrow">Secure Access</p>
          <h1>Checking your session...</h1>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/welcome" replace /> : <AuthPage onAuth={setUser} />} />
      <Route
        path="/welcome"
        element={user ? <WelcomePage user={user} onLogout={() => setUser(null)} /> : <Navigate to="/" replace />}
      />
    </Routes>
  );
}

function AuthPage({ onAuth }: { onAuth: (user: User) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(loginForm)
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.user) {
        setError(data.message ?? "Login failed.");
        return;
      }

      onAuth(data.user);
      navigate("/welcome");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignup(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (signupForm.phone.trim().length !== 10) {
        setError("Phone number must be exactly 10 digits.");
        return;
      }

      if (signupForm.password !== signupForm.confirmPassword) {
        setError("Confirm password must match the password.");
        return;
      }

      const payload = {
        fullName: signupForm.fullName,
        email: signupForm.email,
        phone: `${signupForm.countryCode} ${signupForm.phone.trim()}`,
        city: signupForm.city,
        password: signupForm.password
      };
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.user) {
        setError(data.message ?? "Registration failed.");
        return;
      }

      setSuccess(data.message ?? "Account created.");
      onAuth(data.user);
      navigate("/welcome");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="screen">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Modern TypeScript Stack</p>
          <h1>Secure login for real users, not demo-only forms.</h1>
          <p className="lead">
            Create accounts, store user details in a backend database, hash passwords securely, and show a protected
            welcome page after login.
          </p>
          <div className="pill-row">
            <span>React 19</span>
            <span>TypeScript</span>
            <span>Express 5</span>
            <span>SQLite</span>
            <span>Bcrypt Hashing</span>
          </div>
        </div>
        <div className="card auth-card">
          <div className="toggle">
            <button
              className={mode === "login" ? "active" : ""}
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
              }}
            >
              Login
            </button>
            <button
              className={mode === "signup" ? "active" : ""}
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
                setSuccess("");
              }}
            >
              Create account
            </button>
          </div>

          {mode === "login" ? (
            <form className="form" onSubmit={handleLogin}>
              <label>
                Email
                <input
                  type="email"
                  placeholder="shindeprathmesh50@gmail.com"
                  autoComplete="email"
                  value={loginForm.email}
                  onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
                />
              </label>
              <label>
                Password
                <div className="password-field">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="Password here"
                    autoComplete="current-password"
                    value={loginForm.password}
                    onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowLoginPassword((value) => !value)}
                  >
                    {showLoginPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>
              <StatusMessage error={error} success={success} />
              <button className="primary" type="submit" disabled={submitting}>
                {submitting ? "Signing in..." : "Login"}
              </button>
            </form>
          ) : (
            <form className="form" onSubmit={handleSignup}>
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Prathmesh Shinde"
                  autoComplete="name"
                  value={signupForm.fullName}
                  onChange={(event) => setSignupForm({ ...signupForm, fullName: event.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  placeholder="shindeprathmesh27@outlook.com"
                  autoComplete="email"
                  value={signupForm.email}
                  onChange={(event) => setSignupForm({ ...signupForm, email: event.target.value })}
                />
              </label>
              <label>
                Phone
                <div className="phone-row">
                  <select
                    value={signupForm.countryCode}
                    aria-label="Country code"
                    onChange={(event) => setSignupForm({ ...signupForm, countryCode: event.target.value })}
                  >
                    {countryCodes.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    autoComplete="tel-national"
                    inputMode="numeric"
                    maxLength={10}
                    value={signupForm.phone}
                    onChange={(event) =>
                      setSignupForm({
                        ...signupForm,
                        phone: event.target.value.replace(/\D/g, "").slice(0, 10)
                      })
                    }
                  />
                </div>
              </label>
              <label>
                City
                <input
                  type="text"
                  placeholder="Pune"
                  autoComplete="address-level2"
                  value={signupForm.city}
                  onChange={(event) => setSignupForm({ ...signupForm, city: event.target.value })}
                />
              </label>
              <label>
                Password
                <div className="password-field">
                  <input
                    type={showSignupPassword ? "text" : "password"}
                    placeholder="Password here"
                    autoComplete="new-password"
                    value={signupForm.password}
                    onChange={(event) => setSignupForm({ ...signupForm, password: event.target.value })}
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowSignupPassword((value) => !value)}
                  >
                    {showSignupPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>
              <label>
                Confirm Password
                <input
                  type="password"
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                  value={signupForm.confirmPassword}
                  onChange={(event) => setSignupForm({ ...signupForm, confirmPassword: event.target.value })}
                />
              </label>
              <p className="hint">Use 8+ characters with uppercase, lowercase, number, and special character.</p>
              <StatusMessage error={error} success={success} />
              <button className="primary" type="submit" disabled={submitting}>
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

function WelcomePage({ user, onLogout }: { user: User; onLogout: () => void }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include"
    });
    onLogout();
    navigate("/");
  }

  return (
    <div className="screen shell">
      <section className="card welcome-card">
        <p className="eyebrow">Welcome Page</p>
        <h1>Hello, {user.fullName}</h1>
        <p className="lead">You are logged in successfully. Your account details are securely stored in the backend.</p>
        <div className="details-grid">
          <article>
            <span>Email</span>
            <strong>{user.email}</strong>
          </article>
          <article>
            <span>Phone</span>
            <strong>{user.phone}</strong>
          </article>
          <article>
            <span>City</span>
            <strong>{user.city}</strong>
          </article>
          <article>
            <span>Member Since</span>
            <strong>{formatMemberSince(user.createdAt)}</strong>
          </article>
        </div>
        <StatusMessage error={error} success="" />
        <button className="primary" type="button" onClick={() => void handleLogout()}>
          Logout
        </button>
      </section>
    </div>
  );
}

function StatusMessage({ error, success }: { error: string; success: string }) {
  if (!error && !success) {
    return null;
  }

  return <p className={error ? "message error" : "message success"}>{error || success}</p>;
}

function formatMemberSince(value: string) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(parsed);
}

export default App;
