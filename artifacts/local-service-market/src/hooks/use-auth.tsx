import { createContext, useContext, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { useGetCurrentUser, type User } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  requireAuth: () => void;
  requireRole: (role: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const { data: user, isLoading, isError, error } = useGetCurrentUser({
    query: {
      retry: false,
      staleTime: 5 * 60 * 1000, // 5 mins
    }
  });

  const isAuthenticated = !!user && !isError;

  const handleLogout = () => {
    // We don't actually call the mutation here, the UI will call it 
    // and then invalidate queries or reload
    setLocation("/login");
  };

  const requireAuth = () => {
    if (!isLoading && !isAuthenticated) {
      setLocation("/login");
    }
  };

  const requireRole = (role: string) => {
    if (!isLoading && isAuthenticated && user?.role !== role) {
      setLocation(`/dashboard/${user?.role || 'customer'}`);
    } else if (!isLoading && !isAuthenticated) {
      setLocation("/login");
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated,
      logout: handleLogout,
      requireAuth,
      requireRole
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
