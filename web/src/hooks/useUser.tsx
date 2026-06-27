import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type User } from "../api/client";

const STORAGE_KEY = "mat_user_id";

type UserContextValue = {
  user: User | null;
  loading: boolean;
  error: string | null;
  setUserId: (id: string) => void;
  refresh: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = async (userId?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const { users } = await api.getUsers();
      if (users.length === 0) {
        setError("Ingen användare hittades. Kör npm run db:seed i backend.");
        setUser(null);
        return;
      }

      const stored = userId ?? localStorage.getItem(STORAGE_KEY);
      const found = stored ? users.find((u) => u.id === stored) : users[0];
      const selected = found ?? users[0];
      localStorage.setItem(STORAGE_KEY, selected.id);
      setUser(selected);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunde inte ladda användare");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUser();
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        error,
        setUserId: (id) => {
          localStorage.setItem(STORAGE_KEY, id);
          void loadUser(id);
        },
        refresh: () => loadUser(user?.id),
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser måste användas inom UserProvider");
  return ctx;
}
