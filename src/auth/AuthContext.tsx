import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getToken, saveToken, clearToken } from "./tokenStore";
import { apiFetch, setAuthToken } from "../api/apiClient";

type Motorcycle = {
  id: string;
  iconKey?: string | null;
  nickname: string;
  category: string;
};

type UserActiveMotorcycle = {
  motorcycleId: string | null;
};

type Profile = {
  displayName?: string;
  avatarUrl?: string | null;
  locationShareMode?: "friends" | "off";
  ridingStyle?: "sport" | "touring" | "scenic" | "beginner";
};

type MeResponse = {
  id: string;
  email: string;
  profile: {
    displayName: string;
    avatarUrl?: string | null;
    ridingStyle: string;
    locationShareMode: string;
  };
  motorcycles: Motorcycle[];
  activeBike?: UserActiveMotorcycle | null;
};

type AuthContextType = {
  user: MeResponse | null;
  loading: boolean;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  refreshMe(): Promise<void>;
  updateProfileLocal(patch: Partial<Profile>): void;
  updateActiveBikeLocal(motorcycleId: string): void;
};

const AuthContext = createContext<AuthContextType>(null as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  function setActiveBikeLocal(motorcycleId: string | null) {
    setUser((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        activeBike: {
          motorcycleId,
        },
      };
    });
  }


  async function refreshMe() {
    const me = await apiFetch<MeResponse>("/me");
    console.log("REFRESH ME RESPONSE:", me);
    setUser(me);
  }

  function updateProfileLocal(data: Partial<Profile>) {
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...data,
        },
      };
    });
  }

  function updateActiveBikeLocal(motorcycleId: string) {
    setUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        activeBike: { motorcycleId },
      };
    });
  }

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (token) {
        setAuthToken(token);
        try {
          await refreshMe();
        } catch {
          await clearToken();
          setAuthToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    })();
  }, []);

  async function login(email: string, password: string) {
    type LoginResponse = { token?: string; access_token?: string; accessToken?: string };

    const loginRes = await apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const token = loginRes.token ?? loginRes.access_token ?? loginRes.accessToken;
    if (!token) throw new Error("Login response did not include a token");

    await saveToken(token);
    setAuthToken(token);
    await refreshMe();
  }

  async function logout() {
    await clearToken();
    setAuthToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshMe, updateProfileLocal, updateActiveBikeLocal }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
