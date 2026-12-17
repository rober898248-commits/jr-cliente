import { useEffect, useState } from "react";
import { fetchCurrentUser } from "./lib/api";
import type { User } from "./types";
import { LoginForm } from "./components/LoginForm";
import { ClientsDashboard } from "./components/ClientsDashboard";

const TOKEN_STORAGE_KEY = "clientes_auth_token";

export function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;
    fetchCurrentUser(token)
      .then((res) => {
        if (!cancelled) {
          setUser(res.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCheckingSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleLoginSuccess(newToken: string, loggedUser: User) {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(loggedUser);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Verificando sesión...
      </div>
    );
  }

  if (!token || !user) {
    return <LoginForm onSuccess={handleLoginSuccess} />;
  }

  return (
    <ClientsDashboard token={token} user={user} onLogout={handleLogout} />
  );
}

export default App;
