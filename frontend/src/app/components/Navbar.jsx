"use client";

import Link from "next/link";
import { ShoppingCart, LayoutDashboard, LogOut, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import Cart from "@/app/components/Cart";

export default function Navbar({ setView }) {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center">
          <ShoppingCart className="h-8 w-8 text-blue-500" />
          <h1 className="text-2xl font-bold text-gray-900 ml-2">ecom</h1>
        </div>

        <div className="flex items-center space-x-4">
          {isAuthenticated && !isAdmin && (
            <>
              <div className="relative">
                <Cart />
              </div>
              <Button asChild variant="outline">
                <Link href="/orders">Your Orders</Link>
              </Button>
            </>
          )}

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Button asChild variant="outline">
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-5 w-5 mr-2" />
                    Dashboard
                  </Link>
                </Button>
              )}
              <Button variant="outline" onClick={() => setView("logout")}>
                <LogOut className="h-5 w-5 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setView("login")}>
                <LogIn className="h-5 w-5 mr-2" />
                Login
              </Button>
              <Button variant="outline" onClick={() => setView("register")}>
                <UserPlus className="h-5 w-5 mr-2" />
                Register
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
