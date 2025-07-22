import React, { createContext, useContext, useState, ReactNode } from "react";

interface User {
  id: number;
  username: string;
  email: string;
  roles: string[];
}

interface LoginContextType {
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  user: User | null;
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

export const useLogin = () => {
  const context = useContext(LoginContext);
  if (!context) {
    throw new Error("useLogin must be used within a LoginProvider");
  }
  return context;
};

export const LoginProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => 
    localStorage.getItem("isLoggedIn") === "true"
  );
  
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const login = async (username: string, password: string) => {
    try {
      const response = await fetch("http://localhost:8005/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error(`Login failed: ${response.status}`);
      }

      const data = await response.json();
      
      const userData: User = {
        id: data.id,
        username: data.username,
        email: data.email,
        roles: data.roles
      };
      
      // Update state
      setIsLoggedIn(true);
      setUser(userData);

      // Store authentication data
      localStorage.setItem("jwt_token", data.accessToken);
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("user", JSON.stringify(userData));
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    // Clear state
    setIsLoggedIn(false);
    setUser(null);

    // Clear storage
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    localStorage.removeItem("jwt_token");
  };

  const contextValue: LoginContextType = {
    isLoggedIn,
    login,
    logout,
    user
  };

  return (
    <LoginContext.Provider value={contextValue}>
      {children}
    </LoginContext.Provider>
  );
};

export default LoginContext;