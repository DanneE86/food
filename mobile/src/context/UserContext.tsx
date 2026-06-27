import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, type User } from "../api/client";

const STORAGE_KEY = "mat_user_id";

type UserContextValue = {
  user: User | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const { users } = await api.getUsers();
      if (users.length === 0) {
        setError("Ingen användare hittades. Kör db:seed i backend.");
        setUser(null);
        return;
      }

      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const found = stored ? users.find((u) => u.id === stored) : users[0];
      const selected = found ?? users[0];
      await AsyncStorage.setItem(STORAGE_KEY, selected.id);
      setUser(selected);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}\nKontrollera att backend körs och EXPO_PUBLIC_API_URL.`
          : "Kunde inte ladda användare",
      );
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, error, refresh: loadUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser måste användas inom UserProvider");
  return ctx;
}
