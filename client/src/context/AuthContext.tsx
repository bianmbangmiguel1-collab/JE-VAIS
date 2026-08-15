import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../services/api";

// Interface User enrichie avec les champs livreur
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
  profilePhoto?: string;
  cniUrl?: string;
  selfieUrl?: string;
  isVerified?: boolean;
  courierStatus?: string;
  vehicleModel?: string;
  vehiclePlate?: string;
  vehicleDocUrl?: string;
  drivingLicenseUrl?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loginUser: (token: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loginUser: async () => {},
  logout: () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fonction pour charger l'utilisateur depuis l'API
  const loadUser = async (authToken: string) => {
    api.defaults.headers.common["Authorization"] = `Bearer ${authToken}`;
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user);
    } catch {
      // Si la requête échoue, on déconnecte
      logout();
    }
  };

  // Charge l'utilisateur au démarrage si un token existe
  useEffect(() => {
    if (token) {
      loadUser(token).finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [token]);

  // loginUser attend désormais que l'utilisateur soit chargé avant de résoudre
  const loginUser = async (newToken: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    // Force le chargement immédiat de l'utilisateur avant de continuer
    await loadUser(newToken);
    setIsLoading(false);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  };

  return (
    <AuthContext.Provider value={{ user, token, loginUser, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);