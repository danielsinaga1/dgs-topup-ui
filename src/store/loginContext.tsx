import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface LoginContextType {
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  user: { email: string } | null;
}

const LoginContext = createContext<LoginContextType | null>(null);
const API_BASE_URL = 'http://localhost:8000';

export const useLogin = () => {
  const context = useContext(LoginContext);
  if (!context) {
    throw new Error("useLogin must be used within a LoginProvider");
  }
  return context;
};

export const LoginProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("isLoggedIn") === "true"; // Ambil dari localStorage
  });
  const [user, setUser] = useState<{ email: string } | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  

  const login = async (email: string, password: string) => {
    const response = await fetch("http://localhost:8000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Data:', data);
      setIsLoggedIn(true);
      setUser({ email: data.email });


       // Ambil access token dari response data
       const accessToken = data.access_token; // Sesuaikan dengan nama properti token yang diberikan oleh server

       // Simpan access token ke localStorage atau context
       localStorage.setItem("access_token", accessToken);

      // Simpan di localStorage agar tetap login setelah refresh
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("Message", JSON.stringify({ email: data.message }));
      
    } else {
      throw new Error("Login failed");
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);

    // Hapus dari localStorage
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    
  };

  return (
    <LoginContext.Provider value={{ isLoggedIn, login, logout, user }}>
      {children}
    </LoginContext.Provider>
  );
};
