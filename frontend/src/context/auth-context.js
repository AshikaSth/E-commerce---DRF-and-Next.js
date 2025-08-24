"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { getUser, logoutUser } from "@/utils/auth";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isAuthenticated = !!user;
  useEffect(() => {
    async function loadUser() {
      try {
        const userData = await getUser();
         if (userData) { 
          setUser(userData);
          console.log("AuthContext: User loaded/re-established:", userData);
        } else {
          setUser(null);
          console.log("AuthContext: No user found on load.");
        }
      } catch (err) {
        console.error("Getting User data failed:", err);
        setUser(null);

      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };
 const login = async (userData) => { // Add a login function to the context
    setUser(userData);
    console.log("AuthContext: User logged in:", userData);
  };
  return (
    <AuthContext.Provider value={{  isAuthenticated, loading, login, logout  }}>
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
