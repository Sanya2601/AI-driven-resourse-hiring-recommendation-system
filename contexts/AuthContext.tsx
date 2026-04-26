import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import { UserRole } from "@/types";

// ✅ UPDATED USER TYPE
export interface IUser {
  id: string;          // ✅ FIX
  name: string;
  email: string;
  role: string;

  skills?: string[];   // ✅ FIX
  profileImage?: string;
  resume?: string;
}

interface AuthContextType {
  user: IUser | null;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<IUser>;

  register: (
    name: string,
    email: string,
    phone: string,
    password: string,
    role: UserRole
  ) => Promise<IUser>;

  logout: () => void;
  updateUser: (updated: Partial<IUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 🔥 HELPER (TOKEN GET)
export const getToken = () => localStorage.getItem("token");

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ LOAD USER FROM LOCAL STORAGE
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const parsedUser: IUser = JSON.parse(storedUser);
        parsedUser.role = parsedUser.role?.toLowerCase();
        setUser(parsedUser);
      }
    } catch (error) {
      console.error("Auth load error:", error);
      localStorage.clear();
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ✅ LOGIN
  const login = async (
    email: string,
    password: string
  ): Promise<IUser> => {
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:3000/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      // 🔥 ENSURE _id EXISTS
      if (!data.user._id) {
        console.warn("⚠️ _id missing in backend response");
      }
      const normalizedUser = {
        ...data.user,
        id: data.user._id || data.user.id,
        role: data.user.role?.toLowerCase(),
      };
      localStorage.setItem("user", JSON.stringify(normalizedUser));
      localStorage.setItem("token", data.token);

      setUser(normalizedUser);

      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ REGISTER
  const register = async (
    name: string,
    email: string,
    phone: string,
    password: string,
    role: UserRole
  ): Promise<IUser> => {
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:3000/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      const normalizedUser = {
        ...data.user,
        id: data.user._id || data.user.id,
        role: data.user.role?.toLowerCase(),
      };
      localStorage.setItem("user", JSON.stringify(normalizedUser));
      localStorage.setItem("token", data.token);

      setUser(normalizedUser);

      return normalizedUser;
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ UPDATE USER
  const updateUser = (updated: Partial<IUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const merged = { ...prev, ...updated };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  };

  // ✅ LOGOUT
  const logout = () => {
    localStorage.clear();
    setUser(null);
    window.location.href = "/auth";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ✅ HOOK
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}