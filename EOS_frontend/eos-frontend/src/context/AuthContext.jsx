import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("eos-user");
    if (!storedUser) return;
    try {
      setUser(JSON.parse(storedUser));
    } catch {
      // Corrupted/legacy value — clear it instead of crashing the app.
      localStorage.removeItem("eos-user");
    }
  }, []);

  const login = (userData) => {
    localStorage.setItem("eos-user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("eos-user");
    localStorage.removeItem("token");
    localStorage.removeItem("firstLogin");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
